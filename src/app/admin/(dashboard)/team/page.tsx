'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, Copy, KeyRound, Loader2, LogOut, Trash2, UserPlus } from 'lucide-react';
import { Modal, Toaster, btnGhost, btnPrimary, inputCls, useToasts } from '@/components/admin/cms/ui';

type Role = 'owner' | 'editor' | 'leads';
type Scope = 'all' | 'assigned';

interface Member {
  id: string;
  email: string;
  name: string;
  role: Role;
  leads_scope: Scope;
  active: boolean;
  last_login_at: string | null;
  invite_pending: boolean;
  invite_expires_at: string | null;
}

const ROLE_INFO: Record<Role, { label: string; hint: string }> = {
  owner: { label: 'Owner', hint: 'Everything, including this page' },
  editor: { label: 'Editor', hint: 'Website content only' },
  leads: { label: 'Leads', hint: 'Leads page only' },
};

const fmt = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date(iso)) : 'Never';

async function call<T>(url: string, init?: RequestInit): Promise<T & { error?: string }> {
  const r = await fetch(url, { cache: 'no-store', ...init, headers: { 'Content-Type': 'application/json' } });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(body.error || 'Something went wrong.');
  return body;
}

function InviteLink({ url, onClose }: { url: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <Modal open onClose={onClose} title="Invite link">
      <div className="space-y-4 p-5 text-sm text-gray-600">
        <p>Send this link to the person (WhatsApp or email). It works once and expires in 7 days. It is shown only now.</p>
        <div className="break-all rounded-xl border border-gray-200 bg-gray-50 p-3 font-mono text-xs text-gray-700">{url}</div>
        <div className="flex gap-2">
          <button
            type="button"
            className={btnPrimary}
            onClick={async () => {
              await navigator.clipboard.writeText(url);
              setCopied(true);
            }}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? 'Copied' : 'Copy link'}
          </button>
          <a
            className={btnGhost}
            target="_blank"
            rel="noreferrer"
            href={`https://wa.me/?text=${encodeURIComponent(`Your AkashTalks admin invite (set a password): ${url}`)}`}
          >
            Share on WhatsApp
          </a>
        </div>
      </div>
    </Modal>
  );
}

export default function TeamPage() {
  const [members, setMembers] = useState<Member[] | null>(null);
  const [meId, setMeId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ email: '', name: '', role: 'leads' as Role, leads_scope: 'all' as Scope });
  const [adding, setAdding] = useState(false);
  const [link, setLink] = useState('');
  const [busyId, setBusyId] = useState('');
  const [toRemove, setToRemove] = useState<Member | null>(null);
  const { toasts, push, dismiss } = useToasts();

  const load = useCallback(async () => {
    try {
      const body = await call<{ users: Member[]; me: { id: string | null } }>('/api/admin/team');
      setMembers(body.users);
      setMeId(body.me.id);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the team.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true);
    try {
      const body = await call<{ inviteUrl: string }>('/api/admin/team', { method: 'POST', body: JSON.stringify(form) });
      setLink(body.inviteUrl);
      setForm({ email: '', name: '', role: 'leads', leads_scope: 'all' });
      load();
    } catch (err) {
      push('error', err instanceof Error ? err.message : 'Could not add.');
    } finally {
      setAdding(false);
    }
  }

  async function patch(m: Member, body: Record<string, unknown>, done?: string) {
    setBusyId(m.id);
    try {
      const res = await call<{ inviteUrl?: string }>(`/api/admin/team/${m.id}`, { method: 'PATCH', body: JSON.stringify(body) });
      if (res.inviteUrl) setLink(res.inviteUrl);
      if (done) push('success', done);
      load();
    } catch (err) {
      push('error', err instanceof Error ? err.message : 'Could not save.');
    } finally {
      setBusyId('');
    }
  }

  async function remove() {
    if (!toRemove) return;
    setBusyId(toRemove.id);
    try {
      await call(`/api/admin/team/${toRemove.id}`, { method: 'DELETE' });
      push('success', `${toRemove.name} removed.`);
      setToRemove(null);
      load();
    } catch (err) {
      push('error', err instanceof Error ? err.message : 'Could not remove.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className="max-w-5xl space-y-6 pb-20 font-adm-sans">
      <div>
        <h1 className="font-adm-display text-2xl font-bold text-adm-navy md:text-3xl">Team & access</h1>
        <p className="mt-1 text-sm text-gray-500">
          Everyone signs in with their own email and password. Removing someone or changing their role logs them out immediately.
        </p>
      </div>

      {error && <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{error}</div>}

      <form onSubmit={add} className="space-y-3 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
        <h2 className="flex items-center gap-2 font-semibold text-adm-navy">
          <UserPlus className="h-4 w-4 text-adm-royal" /> Add a person
        </h2>
        <div className="grid gap-3 md:grid-cols-[1.3fr_1fr_1fr_1fr_auto]">
          <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className={inputCls} />
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Name (= caller name)"
            maxLength={80}
            className={inputCls}
          />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })} className={inputCls} aria-label="Role">
            {(Object.keys(ROLE_INFO) as Role[]).map((r) => (
              <option key={r} value={r}>
                {ROLE_INFO[r].label}: {ROLE_INFO[r].hint}
              </option>
            ))}
          </select>
          <select
            value={form.leads_scope}
            onChange={(e) => setForm({ ...form, leads_scope: e.target.value as Scope })}
            disabled={form.role !== 'leads'}
            className={inputCls}
            aria-label="Which leads"
          >
            <option value="all">Sees all leads</option>
            <option value="assigned">Only leads assigned to them</option>
          </select>
          <button type="submit" disabled={adding} className={btnPrimary}>
            {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />} Create invite
          </button>
        </div>
        <p className="text-xs text-gray-400">
          “Only leads assigned to them” matches the lead’s caller to this person’s name. Delete, import, export and “add to sheet” are owner-only.
        </p>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-xs">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-gray-100 bg-gray-50/70 text-[11px] font-bold uppercase tracking-wider text-gray-500">
            <tr>
              <th className="px-4 py-3">Person</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Leads</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Last sign-in</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {!members ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-gray-400">
                  <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                </td>
              </tr>
            ) : members.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-gray-500">
                  No accounts yet. Add yourself as <strong>Owner</strong> first: once your owner account has a password, the shared admin and
                  editor passwords stop working.
                </td>
              </tr>
            ) : (
              members.map((m) => {
                const self = m.id === meId;
                const busy = busyId === m.id;
                return (
                  <tr key={m.id} className={m.active ? '' : 'opacity-60'}>
                    <td className="px-4 py-3">
                      <span className="block font-semibold text-adm-navy">
                        {m.name} {self && <span className="text-xs font-normal text-gray-400">(you)</span>}
                      </span>
                      <span className="block text-xs text-gray-500">{m.email}</span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={m.role}
                        disabled={self || busy}
                        onChange={(e) => patch(m, { role: e.target.value }, 'Role changed.')}
                        className={`${inputCls} !w-auto !py-1.5 text-xs`}
                        aria-label={`Role for ${m.name}`}
                      >
                        {(Object.keys(ROLE_INFO) as Role[]).map((r) => (
                          <option key={r} value={r}>
                            {ROLE_INFO[r].label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      {m.role === 'leads' ? (
                        <select
                          value={m.leads_scope}
                          disabled={busy}
                          onChange={(e) => patch(m, { leads_scope: e.target.value }, 'Saved.')}
                          className={`${inputCls} !w-auto !py-1.5 text-xs`}
                          aria-label={`Leads visible to ${m.name}`}
                        >
                          <option value="all">All leads</option>
                          <option value="assigned">Assigned only</option>
                        </select>
                      ) : (
                        <span className="text-xs text-gray-400">{m.role === 'owner' ? 'All leads' : 'None'}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {!m.active ? (
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 font-semibold text-gray-600">Disabled</span>
                      ) : m.invite_pending ? (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">
                          Invite sent{m.invite_expires_at && Date.parse(m.invite_expires_at) < Date.now() ? ' (expired)' : ''}
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">Active</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-500">{fmt(m.last_login_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1">
                        <button type="button" className={btnGhost} disabled={busy} onClick={() => patch(m, { action: 'invite' })} title="New invite link (also resets the password)">
                          <KeyRound className="h-3.5 w-3.5" /> {m.invite_pending ? 'New link' : 'Reset password'}
                        </button>
                        {!self && (
                          <>
                            <button type="button" className={btnGhost} disabled={busy} onClick={() => patch(m, { action: 'signout' }, `${m.name} signed out everywhere.`)}>
                              <LogOut className="h-3.5 w-3.5" /> Sign out
                            </button>
                            <button type="button" className={btnGhost} disabled={busy} onClick={() => patch(m, { active: !m.active }, m.active ? 'Disabled.' : 'Enabled.')}>
                              {m.active ? 'Disable' : 'Enable'}
                            </button>
                            <button
                              type="button"
                              aria-label={`Remove ${m.name}`}
                              disabled={busy}
                              onClick={() => setToRemove(m)}
                              className="rounded-lg border border-gray-200 bg-white p-1.5 text-gray-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {link && <InviteLink url={link} onClose={() => setLink('')} />}

      <Modal open={Boolean(toRemove)} onClose={() => setToRemove(null)} title="Remove this person?">
        <div className="space-y-4 p-5 text-sm text-gray-600">
          <p>
            <strong className="text-adm-navy">{toRemove?.name}</strong> loses access immediately. Leads assigned to them keep their caller name.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" className={btnGhost} onClick={() => setToRemove(null)}>
              Cancel
            </button>
            <button type="button" onClick={remove} className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700">
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          </div>
        </div>
      </Modal>

      <Toaster toasts={toasts} dismiss={dismiss} />
    </div>
  );
}
