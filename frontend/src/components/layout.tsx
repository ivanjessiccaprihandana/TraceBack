import * as Dialog from '@radix-ui/react-dialog';
import { Boxes, ClipboardList, LayoutDashboard, LogOut, Menu, PackageSearch, Settings, X } from 'lucide-react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth';
import { cn, roleLabels } from '../lib/utils';
import { Button } from './ui';

const nav = [
  { to: '/', label: 'Ringkasan', icon: LayoutDashboard, end: true },
  { to: '/retur', label: 'Retur', icon: ClipboardList },
  { to: '/produk', label: 'Produk & seri', icon: PackageSearch },
];

function Brand() {
  return <div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-xl bg-teal-700 text-white shadow-sm"><Boxes className="h-5 w-5" /></div><div><div className="text-[17px] font-bold tracking-tight text-ink">TraceBack</div><div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Return operations</div></div></div>;
}

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  return <nav className="mt-8 grid gap-1">{nav.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={onNavigate} className={({ isActive }) => cn('flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted transition-colors duration-150 hover:bg-white/70 hover:text-ink', isActive && 'bg-white text-teal-800 shadow-sm ring-1 ring-line')}><Icon className="h-[18px] w-[18px]" />{label}</NavLink>)}</nav>;
}

function UserCard() {
  const { user, logout } = useAuth();
  return <div className="mt-auto border-t border-line pt-4"><div className="mb-3 flex items-center gap-3 px-2"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-teal-100 text-sm font-bold text-teal-800">{user?.name.split(' ').map((x) => x[0]).slice(0, 2).join('')}</div><div className="min-w-0"><div className="truncate text-sm font-semibold text-ink">{user?.name}</div><div className="truncate text-xs text-muted">{roleLabels[user?.role ?? '']}</div></div></div><Button variant="ghost" className="w-full justify-start" onClick={logout}><LogOut className="h-4 w-4" />Keluar</Button></div>;
}

export function AppLayout() {
  const location = useLocation();
  const title = location.pathname === '/' ? 'Ringkasan operasional' : location.pathname.startsWith('/produk') ? 'Produk & nomor seri' : location.pathname.split('/').length > 2 ? 'Detail pemeriksaan' : 'Daftar retur';
  return <div className="min-h-screen bg-canvas">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-[#f2f1ec] px-5 py-6 lg:flex"><Brand /><Navigation /><div className="mt-8 rounded-xl border border-line bg-white/60 p-4"><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted"><Settings className="h-3.5 w-3.5" />SLA operasional</div><p className="mt-2 text-sm leading-5 text-ink">Target penyelesaian retur maksimum 5 hari kerja.</p></div><UserCard /></aside>
    <div className="lg:pl-64">
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-canvas/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
        <div className="flex items-center gap-3"><MobileNav /><div><h1 className="text-base font-semibold text-ink sm:text-lg">{title}</h1><p className="hidden text-xs text-muted sm:block">Pantau setiap unit, dari meja CS sampai kembali ke pelanggan.</p></div></div>
        <div className="flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-muted"><span className="h-2 w-2 rounded-full bg-emerald-500" />Sistem aktif</div>
      </header>
      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8"><Outlet /></main>
    </div>
  </div>;
}

function MobileNav() {
  return <Dialog.Root><Dialog.Trigger asChild><Button variant="ghost" className="h-9 w-9 px-0 lg:hidden" aria-label="Buka menu"><Menu className="h-5 w-5" /></Button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-40 bg-ink/25" /><Dialog.Content className="fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-line bg-[#f2f1ec] p-5 shadow-2xl data-[state=open]:animate-in data-[state=open]:slide-in-from-left data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left"><div className="flex items-center justify-between"><Brand /><Dialog.Close className="rounded-lg p-2 text-muted hover:bg-white"><X className="h-5 w-5" /></Dialog.Close></div><Dialog.Close asChild><div><Navigation /></div></Dialog.Close><UserCard /></Dialog.Content></Dialog.Portal></Dialog.Root>;
}
