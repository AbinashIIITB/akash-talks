'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { PageSwitcher } from '@/components/admin/cms/PageSwitcher';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import {
  Menu,
  Home,
  GraduationCap,
  Stethoscope,
  FileText,
  BookOpen,
  PencilLine,
  Library,
  ImageIcon,
  Users,
  ExternalLink,
  LogOut,
  Sparkles,
  PenSquare,
  SlidersHorizontal,
  PanelTop,
  LayoutTemplate,
  UserCog,
  Bot,
} from 'lucide-react';

const CONTENT_SHORTCUTS = ['/admin/content/site', '/admin/content/navbar', '/admin/content/home'];

interface NavItem {
  href: string;
  label: string;
  icon: typeof Home;
  exact?: boolean;
  contentRoot?: boolean;
  /** Active only when ?filter equals this (blog posts), or, for the plain articles link, when it is not "blog". */
  filter?: string;
  notFilter?: string;
  /** Permission needed to see the link (default: content). */
  need?: 'content' | 'leads' | 'team' | 'any';
}

interface Me {
  name: string;
  email: string | null;
  role: 'owner' | 'editor' | 'leads';
  can: { content: boolean; leads: boolean; team: boolean };
  bootstrap: boolean;
}

const ROLE_LABEL: Record<Me['role'], string> = { owner: 'Owner', editor: 'Editor', leads: 'Leads' };

const NAV_ITEMS: NavItem[] = [
  { href: '/admin', label: 'Dashboard', icon: Home, exact: true },
  { href: '/admin/content', label: 'Website content', icon: PenSquare, contentRoot: true },
  { href: '/admin/content/site', label: 'Site settings', icon: SlidersHorizontal },
  { href: '/admin/content/navbar', label: 'Navigation & footer', icon: PanelTop },
  { href: '/admin/content/home', label: 'Home page', icon: LayoutTemplate },
  { href: '/admin/records/colleges', label: 'Colleges', icon: GraduationCap },
  { href: '/admin/records/medical-colleges', label: 'Medical colleges', icon: Stethoscope },
  { href: '/admin/records/exams', label: 'Exams', icon: FileText },
  { href: '/admin/records/articles', label: 'Articles & guides', icon: BookOpen, notFilter: 'blog' },
  { href: '/admin/records/articles?filter=blog', label: 'Blog posts', icon: PencilLine, filter: 'blog' },
  { href: '/admin/records/sources', label: 'Sources', icon: Library },
  { href: '/admin/engine', label: 'Content engine', icon: Bot, need: 'content' },
  { href: '/admin/seo', label: 'SEO Studio', icon: Sparkles },
  { href: '/admin/media', label: 'Media library', icon: ImageIcon },
  { href: '/admin/leads', label: 'Leads', icon: Users, need: 'leads' },
  { href: '/admin/team', label: 'Team & access', icon: UserCog, need: 'team' },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const search = useSearchParams();
  const filter = (search.get('filter') || '').replace(/^\//, '');
  const [me, setMe] = useState<Me | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia('(min-width: 64rem)');
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, [open]);

  useEffect(() => {
    fetch('/api/admin/me', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then(setMe)
      .catch(() => setMe(null));
  }, []);

  const visible = NAV_ITEMS.filter((item) => {
    if (!me) return false;
    const need = item.need ?? 'content';
    return need === 'any' || me.can[need];
  });

  const isActive = (item: NavItem) => {
    const base = item.href.split('?')[0];
    if (item.exact) return pathname === base;
    if (item.contentRoot) {
      return (
        (pathname === base || pathname.startsWith(`${base}/`)) &&
        !CONTENT_SHORTCUTS.some((h) => pathname === h || pathname.startsWith(`${h}/`))
      );
    }
    const inPath = pathname === base || pathname.startsWith(`${base}/`);
    if (!inPath) return false;
    if (item.filter) return pathname === base && filter === item.filter;
    if (item.notFilter) return !(pathname === base && filter === item.notFilter);
    return true;
  };

  const navigation = (
    <aside className="min-h-0 flex-1 bg-adm-navy text-white flex flex-col font-adm-sans">
      <div className="pl-5 pr-11 py-5 lg:pr-5 border-b border-white/10">
        <Link href="/admin" className="flex items-center gap-3 outline-none focus-visible:ring-2 focus-visible:ring-[#f6c804] rounded-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.webp" alt="" className="h-9 w-auto max-w-[84px] rounded-md bg-white p-1 object-contain" />
          <div className="leading-tight">
            <h2 className="text-[15px] font-adm-display font-bold text-white tracking-tight">AkashTalks Admin</h2>
            <p className="text-[10px] text-white/60 mt-0.5 uppercase tracking-widest font-semibold">Content Management</p>
          </div>
        </Link>
      </div>

      {me?.can.content && (
        <div className="px-3 pt-4">
          <PageSwitcher
            variant="sidebar"
            hotkey={!/^\/admin\/(content|records)\/[^/]+/.test(pathname)}
            beforeNavigate={() => {
              setOpen(false);
              return true;
            }}
          />
        </div>
      )}

      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto overscroll-contain" aria-label="Admin">
        {visible.map((item) => {
          const active = isActive(item);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-11 lg:min-h-0 items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[#f6c804] ${
                active ? 'bg-[#f6c804] text-[#142033] font-semibold shadow-md' : 'text-white/75 hover:text-white hover:bg-white/10'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-[#142033]' : 'text-[#f6c804]'}`} aria-hidden />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="pt-3 mt-3 border-t border-white/10">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <span className="flex items-center gap-3">
              <ExternalLink className="w-4 h-4 text-[#f6c804]" aria-hidden />
              <span>View site</span>
            </span>
            <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-white/70">Live</span>
          </Link>
        </div>
      </nav>

      <div className="p-4 border-t border-white/10 bg-black/10">
        {me && (
          <div className="mb-2 px-1">
            <p className="truncate text-sm font-semibold text-white">{me.name}</p>
            <p className="truncate text-[11px] text-white/60">
              {ROLE_LABEL[me.role]}
              {me.email ? ` · ${me.email}` : ''}
            </p>
            {me.bootstrap && (
              <Link href="/admin/team" className="mt-1.5 block rounded-lg bg-[#f6c804] px-2 py-1 text-[11px] font-semibold text-[#142033]">
                Shared login: create your own owner account
              </Link>
            )}
          </div>
        )}
        <form action="/api/admin/logout" method="POST">
          <button
            type="submit"
            className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl hover:bg-red-500/20 text-red-200 hover:text-red-100 text-sm font-medium transition-colors"
          >
            <LogOut className="w-4 h-4" aria-hidden />
            <span>Log out</span>
          </button>
        </form>
      </div>
    </aside>
  );

  return (
    <>
      <div className="fixed inset-y-0 left-0 z-50 hidden w-64 shadow-xl lg:flex lg:flex-col">
        {navigation}
      </div>
      <header className="flex h-14 items-center gap-2 bg-adm-navy px-3 text-white lg:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger className="grid size-11 place-items-center rounded-lg bg-white/10" aria-label="Open admin menu">
            <Menu className="size-5" aria-hidden />
          </SheetTrigger>
          <SheetContent side="left" aria-describedby={undefined}
            className="w-80 max-w-[92vw] gap-0 border-0 bg-adm-navy text-white [&>button]:p-2"
            onClick={(event) => {
              if ((event.target as Element).closest('a')) setOpen(false);
            }}>
            <SheetTitle className="sr-only">Admin menu</SheetTitle>
            {navigation}
          </SheetContent>
        </Sheet>
        <Link href="/admin" className="font-bold">AkashTalks Admin</Link>
      </header>
    </>
  );
}
