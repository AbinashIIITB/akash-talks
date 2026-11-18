'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  ExternalLink,
  History,
  Loader2,
  Monitor,
  PanelRightClose,
  PanelRightOpen,
  RefreshCw,
  Rocket,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
} from 'lucide-react';
import type { SchemaSection } from '@/lib/cms/types';
import { ApiError, api, clone, cn, deepEqual, fmtDate, getIn, jsonInit, setIn, type Path } from './util';
import { Modal, Skeleton, Toaster, btnGhost, btnPrimary, useToasts } from './ui';
import { SchemaForm } from './SchemaForm';
import { PageSwitcher } from './PageSwitcher';
import { DbBanner, collectionMeta, recordHref } from './records-shared';

interface Definition {
  key: string;
  title: string;
  singular: string;
  idField: string;
  sections: SchemaSection[];
}
interface Row {
  status: 'published' | 'hidden';
  draft: Record<string, unknown> | null;
  data: Record<string, unknown> | null;
  updated_at: string | null;
  updated_by: string | null;
}
interface ExistingPayload {
  definition: Definition;
  bundled: any;
  row: Row | null;
  merged: any;
  mergedDraft: any;
  isNew: boolean;
}
interface Version {
  id: number;
  created_at: string;
  created_by: string | null;
}
interface Derived {
  publicPath: string | null;
  title: string;
  errors: Record<string, string>;
}

type Device = 'desktop' | 'tablet' | 'mobile';
const DEVICE_WIDTH: Record<Device, string> = { desktop: '100%', tablet: '820px', mobile: '390px' };
const SPLIT_KEY = 'akash-cms-split';
const PREVIEW_KEY = 'akash-cms-preview-open';

function readStore(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeStore(key: string, v: string) {
  try {
    window.localStorage.setItem(key, v);
  } catch {
    /* ignore */
  }
}

interface Props {
  collection: string;
  /** Undefined = the "Add new" screen. */
  recordId?: string;
}

export function RecordEditor({ collection, recordId }: Props) {
  const router = useRouter();
  const meta = collectionMeta(collection);
  const creating = recordId === undefined;
  const apiBase = `/api/admin/records/${collection}`;
  const recordApi = creating ? apiBase : `${apiBase}/${encodeURIComponent(recordId)}`;

  const [definition, setDefinition] = useState<Definition | null>(null);
  const [defaults, setDefaults] = useState<any>(null);
  const [row, setRow] = useState<Row | null>(null);
  const [isNew, setIsNew] = useState(creating);
  const [value, setValue] = useState<any>(null);
  const [baseline, setBaseline] = useState<any>(null);
  const [loadError, setLoadError] = useState<{ message: string; status: number } | null>(null);
  const [dbMessage, setDbMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState<null | 'draft' | 'publish' | 'discard' | 'status' | 'revert'>(null);
  const [derived, setDerived] = useState<Derived | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [versions, setVersions] = useState<Version[] | null>(null);
  const [versionsError, setVersionsError] = useState<string | null>(null);
  const [restoring, setRestoring] = useState<number | null>(null);
  const [device, setDevice] = useState<Device>('desktop');
  const [previewOpen, setPreviewOpen] = useState(true);
  const [splitPx, setSplitPx] = useState<number | null>(null);
  const [previewLoading, setPreviewLoading] = useState(true);
  const { toasts, push, dismiss } = useToasts();

  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const pendingScroll = useRef<number | null>(null);
  const valueRef = useRef<any>(null);
  const dirtyRef = useRef(false);
  const savedPathRef = useRef<string | null>(null);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      if (creating) {
        const res = await api<{ definition: Definition; blank: any }>(`${apiBase}/new`);
        const doc = clone(res.blank ?? {});
        setDefinition(res.definition);
        setDefaults(clone(res.blank ?? {}));
        setValue(doc);
        setBaseline(clone(doc));
        setRow(null);
        setIsNew(true);
      } else {
        const res = await api<ExistingPayload>(recordApi);
        const doc = clone(res.mergedDraft ?? res.merged ?? {});
        setDefinition(res.definition);
        setDefaults(res.bundled ?? {});
        setRow(res.row);
        setIsNew(Boolean(res.isNew));
        setValue(doc);
        setBaseline(clone(doc));
      }
    } catch (e) {
      const status = e instanceof ApiError ? e.status : 0;
      if (status === 503) setDbMessage(e instanceof Error ? e.message : null);
      setLoadError({ message: e instanceof Error ? e.message : 'Failed to load', status });
    }
  }, [creating, apiBase, recordApi]);

  useEffect(() => {
    void load();
  }, [load]);

  valueRef.current = value;
  const dirty = useMemo(() => value !== null && baseline !== null && !deepEqual(value, baseline), [value, baseline]);
  dirtyRef.current = dirty;
  const hasDraft = !!row?.draft;
  const hidden = row?.status === 'hidden';
  const status: 'unsaved' | 'draft' | 'published' = dirty ? 'unsaved' : hasDraft ? 'draft' : 'published';

  const onChange = useCallback((path: Path, v: any) => {
    setValue((prev: any) => setIn(prev, path, v));
  }, []);

  // Public path / title / validation, derived server-side from the current form value.
  useEffect(() => {
    if (value === null) return;
    let alive = true;
    const t = window.setTimeout(() => {
      api<Derived>(`${apiBase}/new`, jsonInit('POST', { data: value }))
        .then((d) => alive && setDerived(d))
        .catch(() => undefined);
    }, 300);
    return () => {
      alive = false;
      window.clearTimeout(t);
    };
  }, [value, apiBase]);

  // ------------------------------------------------------------ preview
  const previewPath = derived?.publicPath ?? null;
  // Keep the iframe on the last good path while typing; reload only through explicit refresh/save.
  if (previewPath && savedPathRef.current === null) savedPathRef.current = previewPath;
  const frameSrc = savedPathRef.current ? `/api/admin/preview?path=${encodeURIComponent(savedPathRef.current)}` : null;

  const reloadPreview = useCallback(() => {
    const frame = iframeRef.current;
    if (!frame) return;
    try {
      pendingScroll.current = frame.contentWindow?.scrollY ?? 0;
      setPreviewLoading(true);
      frame.contentWindow?.location.reload();
    } catch {
      setPreviewLoading(true);
      if (frame.src) frame.src = frame.src;
    }
  }, []);

  const onFrameLoad = useCallback(() => {
    setPreviewLoading(false);
    const y = pendingScroll.current;
    pendingScroll.current = null;
    if (y === null) return;
    try {
      const win = iframeRef.current?.contentWindow;
      win?.scrollTo(0, y);
      window.setTimeout(() => win?.scrollTo(0, y), 400);
    } catch {
      /* cross-origin */
    }
  }, []);

  useEffect(() => {
    return () => {
      void fetch(`/api/admin/preview/exit?path=${encodeURIComponent('/')}`, { keepalive: true, redirect: 'manual', credentials: 'same-origin' }).catch(() => undefined);
    };
  }, []);

  // ------------------------------------------------------------ persistence
  const fail = useCallback(
    (e: unknown, fallback: string) => {
      if (e instanceof ApiError && e.status === 503) setDbMessage(e.message);
      push('error', e instanceof Error ? e.message : fallback);
    },
    [push],
  );

  const save = useCallback(
    async (mode: 'draft' | 'publish') => {
      if (!definition || valueRef.current === null || busy) return;
      const data = valueRef.current;
      setBusy(mode);
      try {
        if (creating) {
          const idField = definition.idField;
          const id = String(getIn(data, [idField]) ?? '').trim();
          if (!id) {
            push('error', `Fill in "${idField}" first: it becomes the address of the new ${meta?.singular ?? 'record'}.`);
            return;
          }
          await api(apiBase, jsonInit('POST', { data }));
          setBaseline(clone(data));
          dirtyRef.current = false;
          push('success', `Created. Opening the ${meta?.singular ?? 'record'}.`);
          router.replace(recordHref(collection, id));
          return;
        }
        await api(recordApi, jsonInit('PUT', { data, mode }));
        setDbMessage(null);
        push('success', mode === 'publish' ? 'Published. The live site now shows these changes.' : 'Draft saved. Preview updated.');
        const pathChanged = !!derived?.publicPath && derived.publicPath !== savedPathRef.current;
        if (pathChanged) savedPathRef.current = derived?.publicPath ?? null;
        await load();
        if (!pathChanged) reloadPreview();
      } catch (e) {
        fail(e, 'Save failed');
      } finally {
        setBusy(null);
      }
    },
    [definition, busy, creating, apiBase, recordApi, collection, meta, router, push, fail, load, reloadPreview, derived],
  );

  const discard = useCallback(async () => {
    if (busy || creating) return;
    if (!window.confirm('Discard the saved draft and unsaved edits? The editor will go back to the published version.')) return;
    setBusy('discard');
    try {
      await api(`${recordApi}/discard`, { method: 'POST' });
      await load();
      push('success', 'Draft discarded.');
      reloadPreview();
    } catch (e) {
      fail(e, 'Could not discard draft');
    } finally {
      setBusy(null);
    }
  }, [busy, creating, recordApi, load, push, reloadPreview, fail]);

  const toggleHidden = useCallback(async () => {
    if (busy || creating) return;
    setBusy('status');
    try {
      await api(`${recordApi}/status`, jsonInit('POST', { status: hidden ? 'published' : 'hidden' }));
      await load();
      push('success', hidden ? 'Now visible on the site.' : 'Hidden from the site.');
    } catch (e) {
      fail(e, 'Could not change visibility');
    } finally {
      setBusy(null);
    }
  }, [busy, creating, recordApi, hidden, load, push, fail]);

  const revert = useCallback(async () => {
    if (busy || creating) return;
    const msg = isNew
      ? `Delete this ${meta?.singular ?? 'record'}? It was added in the admin and will be removed permanently.`
      : `Revert to the original ${meta?.singular ?? 'record'}? All saved edits and drafts will be lost.`;
    if (!window.confirm(msg)) return;
    setBusy('revert');
    try {
      await api(`${recordApi}/revert`, { method: 'POST' });
      if (isNew) {
        dirtyRef.current = false;
        router.replace(`/admin/records/${collection}`);
        return;
      }
      await load();
      push('success', 'Reverted to the original.');
      reloadPreview();
    } catch (e) {
      fail(e, 'Revert failed');
    } finally {
      setBusy(null);
    }
  }, [busy, creating, isNew, meta, recordApi, router, collection, load, push, reloadPreview, fail]);

  // Cmd/Ctrl+S
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void save('draft');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [save]);

  // Unsaved changes guards
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a');
      if (!a || !a.href || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      if (!window.confirm('You have unsaved changes. Leave without saving?')) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('click', onClick, true);
    };
  }, [dirty]);

  // ------------------------------------------------------------ history
  const openHistory = useCallback(async () => {
    setHistoryOpen(true);
    setVersions(null);
    setVersionsError(null);
    try {
      const res = await api<{ versions: Version[] }>(`${recordApi}/versions`);
      setVersions(res.versions || []);
    } catch (e) {
      setVersionsError(e instanceof Error ? e.message : 'Could not load history');
    }
  }, [recordApi]);

  const restore = useCallback(
    async (v: Version) => {
      if (dirty && !window.confirm('Restoring replaces your unsaved edits. Continue?')) return;
      setRestoring(v.id);
      try {
        await api(`${recordApi}/versions/${v.id}`, { method: 'POST' });
        await load();
        setHistoryOpen(false);
        push('success', 'Version restored into the draft. Review it, then publish.');
        reloadPreview();
      } catch (e) {
        fail(e, 'Restore failed');
      } finally {
        setRestoring(null);
      }
    },
    [dirty, recordApi, load, push, reloadPreview, fail],
  );

  // ------------------------------------------------------------ split resize
  useEffect(() => {
    const s = readStore(SPLIT_KEY);
    if (s && Number(s) > 0) setSplitPx(Number(s));
    if (readStore(PREVIEW_KEY) === '0') setPreviewOpen(false);
  }, []);

  const startDrag = (e: React.PointerEvent) => {
    e.preventDefault();
    const box = containerRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const frame = iframeRef.current;
    if (frame) frame.style.pointerEvents = 'none';
    const move = (ev: PointerEvent) => setSplitPx(Math.min(Math.max(ev.clientX - rect.left, 380), rect.width - 320));
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      if (frame) frame.style.pointerEvents = '';
      setSplitPx((p) => {
        if (p) writeStore(SPLIT_KEY, String(Math.round(p)));
        return p;
      });
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const togglePreview = () => {
    setPreviewOpen((o) => {
      writeStore(PREVIEW_KEY, o ? '0' : '1');
      return !o;
    });
  };

  // ------------------------------------------------------------ render
  const listHref = `/admin/records/${collection}`;
  const singular = meta?.singular ?? 'record';
  const title = creating ? `New ${singular}` : derived?.title || (definition ? String(getIn(value, [definition.idField]) ?? recordId) : recordId);
  const errorEntries = Object.entries(derived?.errors ?? {});

  if (loadError && !definition) {
    return (
      <div className="-m-6 md:-m-8 p-8 font-adm-sans">
        <Link href={listHref} className="inline-flex items-center gap-1.5 text-xs font-semibold text-adm-royal mb-6">
          <ArrowLeft className="w-3.5 h-3.5" /> {meta?.title ?? 'Records'}
        </Link>
        {loadError.status === 503 ? (
          <DbBanner message={loadError.message} />
        ) : (
          <div role="alert" className="max-w-xl rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            <p className="font-bold mb-1">{loadError.status === 404 ? `This ${singular} does not exist` : `Could not open this ${singular}`}</p>
            <p>{loadError.message}</p>
            <button type="button" className={cn(btnGhost, 'mt-4')} onClick={() => void load()}>
              <RefreshCw className="w-3.5 h-3.5" /> Try again
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="-m-6 md:-m-8 h-screen flex flex-col font-adm-sans bg-[#faf8ff]">
      <header className="shrink-0 z-30 bg-white border-b border-gray-200 px-5 py-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link href={listHref} className="p-2 -ml-2 rounded-lg text-gray-500 hover:bg-gray-100 outline-none focus-visible:ring-2 focus-visible:ring-adm-royal/40" aria-label={`Back to ${meta?.title ?? 'list'}`}>
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="min-w-0 max-w-[420px]">
          <div className="flex items-center gap-2.5">
            <h1 className="font-adm-display font-bold text-adm-navy text-lg leading-tight overflow-hidden text-ellipsis whitespace-nowrap">
              {definition ? title : <Skeleton className="h-5 w-40" />}
            </h1>
            {definition && !creating && <StatusPill status={status} />}
            {hidden && <span className="px-2 py-0.5 rounded-full border border-gray-300 bg-gray-100 text-gray-700 text-[10px] font-bold">Hidden</span>}
            {isNew && !creating && <span className="px-2 py-0.5 rounded-full border border-sky-200 bg-sky-50 text-sky-800 text-[10px] font-bold">New</span>}
          </div>
          <p className="text-[11px] text-gray-500 mt-0.5 overflow-hidden text-ellipsis whitespace-nowrap">
            {creating ? 'Not created yet' : row?.updated_at ? `Last saved ${fmtDate(row.updated_at)}` : 'Showing the original content'}
            {definition && <span className="hidden md:inline"> &middot; Ctrl/Cmd + S saves a draft</span>}
          </p>
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          <PageSwitcher beforeNavigate={() => !dirtyRef.current || window.confirm('You have unsaved changes. Leave without saving?')} />
          {derived?.publicPath && !creating && (
            <a href={derived.publicPath} target="_blank" rel="noopener noreferrer" className={btnGhost}>
              <ExternalLink className="w-3.5 h-3.5" /> View live
            </a>
          )}
          {!creating && (
            <>
              <button type="button" className={btnGhost} onClick={() => void openHistory()} disabled={!definition}>
                <History className="w-3.5 h-3.5" /> History
              </button>
              <button type="button" className={btnGhost} onClick={() => void toggleHidden()} disabled={!definition || !!busy} title={hidden ? 'Show on the site' : 'Hide from the site'}>
                {busy === 'status' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />} {hidden ? 'Show' : 'Hide'}
              </button>
              <button type="button" className={cn(btnGhost, 'text-red-700 hover:bg-red-50')} onClick={() => void revert()} disabled={!definition || !!busy || (!isNew && !row)}>
                {busy === 'revert' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : isNew ? <Trash2 className="w-3.5 h-3.5" /> : <Undo2 className="w-3.5 h-3.5" />} {isNew ? 'Delete' : 'Revert to original'}
              </button>
              <button type="button" className={cn(btnGhost, 'text-red-700 hover:bg-red-50')} onClick={() => void discard()} disabled={!definition || !!busy || (!hasDraft && !dirty)}>
                {busy === 'discard' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Undo2 className="w-3.5 h-3.5" />} Discard draft
              </button>
            </>
          )}
          <button type="button" className={btnGhost} onClick={togglePreview} aria-pressed={previewOpen} title={previewOpen ? 'Hide preview' : 'Show preview'}>
            {previewOpen ? <PanelRightClose className="w-3.5 h-3.5" /> : <PanelRightOpen className="w-3.5 h-3.5" />} Preview
          </button>
          {!creating && (
            <button type="button" className={btnGhost} onClick={() => void save('draft')} disabled={!definition || !!busy}>
              {busy === 'draft' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Save draft
            </button>
          )}
          <button type="button" className={btnPrimary} onClick={() => void save('publish')} disabled={!definition || !!busy || (!creating && !dirty && !hasDraft)}>
            {busy === 'publish' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Rocket className="w-3.5 h-3.5" />} {creating ? `Create ${singular}` : 'Publish'}
          </button>
        </div>
      </header>

      {(dbMessage || errorEntries.length > 0) && (
        <div className="shrink-0 px-5 pt-4 space-y-3">
          {dbMessage && <DbBanner message={dbMessage} />}
          {errorEntries.length > 0 && (
            <div role="status" className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 max-w-3xl">
              <p className="font-bold mb-1">Fix before publishing</p>
              <ul className="list-disc pl-5 space-y-0.5">
                {errorEntries.map(([k, m]) => (
                  <li key={k}>
                    <span className="font-mono text-xs">{k}</span>: {m}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div ref={containerRef} className="flex-1 min-h-0 flex">
        <div className="min-w-0 overflow-y-auto px-5 py-4" style={previewOpen ? { width: splitPx ?? '55%', flexShrink: 0 } : { flex: 1 }}>
          {!definition ? (
            <div className="space-y-4">
              <Skeleton className="h-11" />
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-20" />
              ))}
            </div>
          ) : (
            <SchemaForm sections={definition.sections} value={value} defaults={defaults} onChange={onChange} />
          )}
          <div className="h-24" />
        </div>

        {previewOpen && (
          <>
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize preview"
              tabIndex={0}
              onPointerDown={startDrag}
              onKeyDown={(e) => {
                const w = containerRef.current?.getBoundingClientRect().width ?? 1200;
                const cur = splitPx ?? w * 0.55;
                if (e.key === 'ArrowLeft') setSplitPx(Math.max(380, cur - 30));
                if (e.key === 'ArrowRight') setSplitPx(Math.min(w - 320, cur + 30));
              }}
              className="w-1.5 shrink-0 cursor-col-resize bg-gray-200 hover:bg-adm-royal/60 focus-visible:bg-adm-royal outline-none transition-colors"
            />
            <div className="flex-1 min-w-0 flex flex-col bg-gray-100">
              <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-2 bg-white border-b border-gray-200">
                <div className="flex rounded-lg bg-gray-100 p-0.5" role="group" aria-label="Preview device">
                  {([
                    ['desktop', Monitor, 'Desktop'],
                    ['tablet', Tablet, 'Tablet'],
                    ['mobile', Smartphone, 'Mobile'],
                  ] as const).map(([d, Icon, label]) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDevice(d)}
                      aria-pressed={device === d}
                      aria-label={label}
                      title={label}
                      className={cn('p-1.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-adm-royal/40', device === d ? 'bg-white shadow-sm text-adm-royal' : 'text-gray-500')}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-gray-500 truncate hidden md:block">
                  Preview shows the <strong>saved draft</strong>. Save draft to refresh.
                </p>
                <button type="button" className={btnGhost} onClick={reloadPreview} disabled={!frameSrc}>
                  <RefreshCw className={cn('w-3.5 h-3.5', previewLoading && frameSrc && 'animate-spin')} /> Refresh
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-auto flex justify-center p-0 md:p-3 relative">
                {creating ? (
                  <p className="m-auto max-w-xs text-center text-sm text-gray-500">The preview appears once the {singular} is created. Fill in the form and click Create {singular}.</p>
                ) : frameSrc ? (
                  <iframe
                    ref={iframeRef}
                    title="Live preview"
                    src={frameSrc}
                    onLoad={onFrameLoad}
                    style={{ width: DEVICE_WIDTH[device] }}
                    className={cn('h-full bg-white border-0 transition-[width] duration-200', device !== 'desktop' && 'rounded-xl shadow-lg border border-gray-300')}
                  />
                ) : (
                  <p className="m-auto max-w-xs text-center text-sm text-gray-500">{definition ? `This ${singular} has no public page to preview.` : 'Loading preview'}</p>
                )}
                {previewLoading && frameSrc && (
                  <div className="absolute top-5 right-6 bg-white/90 rounded-full p-1.5 shadow">
                    <Loader2 className="w-4 h-4 animate-spin text-adm-royal" />
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {historyOpen && (
        <Modal open={historyOpen} onClose={() => setHistoryOpen(false)} title="Version history">
          <div className="p-5">
            {versionsError ? (
              <p role="alert" className="text-sm text-red-600">{versionsError}</p>
            ) : versions === null ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-12" />
                ))}
              </div>
            ) : versions.length === 0 ? (
              <div className="py-10 text-center text-gray-400">
                <History className="w-8 h-8 mx-auto mb-2" aria-hidden />
                <p className="text-sm font-semibold text-gray-500">No versions yet</p>
                <p className="text-xs">A version is recorded every time you publish.</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {versions.map((v) => (
                  <li key={v.id} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <p className="text-sm font-semibold text-adm-navy">{fmtDate(v.created_at)}</p>
                      <p className="text-[11px] text-gray-500">{v.created_by ? `by ${v.created_by}` : `Version #${v.id}`}</p>
                    </div>
                    <button type="button" className={btnGhost} onClick={() => void restore(v)} disabled={restoring !== null}>
                      {restoring === v.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Undo2 className="w-3.5 h-3.5" />} Restore
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Modal>
      )}

      <Toaster toasts={toasts} dismiss={dismiss} />
    </div>
  );
}

function StatusPill({ status }: { status: 'unsaved' | 'draft' | 'published' }) {
  const map = {
    published: { label: 'Published', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-500' },
    draft: { label: 'Draft changes', cls: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-500' },
    unsaved: { label: 'Unsaved', cls: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-500' },
  }[status];
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold', map.cls)}>
      <span className={cn('w-1.5 h-1.5 rounded-full', map.dot)} aria-hidden /> {map.label}
    </span>
  );
}
