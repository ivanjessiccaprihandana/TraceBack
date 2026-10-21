import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CheckCircle2, CircleAlert, Clock3, Inbox, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import type { ReturnItem } from '../lib/types';
import { formatDate, roleLabels, statusLabels } from '../lib/utils';
import { Button, Skeleton, StatusBadge } from '../components/ui';

type Summary = {
  needsAction: number; overdue: number; completedThisMonth: number;
  queue: ReturnItem[];
  recentActivities: { id: string; action: string; note?: string; createdAt: string; user: { name: string; role: string }; return: { id: string; code: string } }[];
};

export function DashboardPage() {
  const { data, isLoading, error } = useQuery({ queryKey: ['dashboard'], queryFn: () => api<Summary>('/dashboard') });
  if (error) return <ErrorState />;
  return <div className="space-y-8">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-medium text-teal-700">Rabu, 21 Oktober 2026</p><h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink">Yang perlu ditindaklanjuti hari ini</h2><p className="mt-1 text-sm text-muted">Prioritas disusun berdasarkan tenggat dan tahap proses.</p></div><Button asChild><Link to="/retur?baru=1">Buat pengajuan <ArrowRight className="h-4 w-4" /></Link></Button></div>

    <section className="grid gap-4 sm:grid-cols-3">
      <Metric icon={Inbox} label="Dalam antrean" value={data?.needsAction} loading={isLoading} note="semua proses aktif" />
      <Metric icon={CircleAlert} label="Lewat tenggat" value={data?.overdue} loading={isLoading} note="perlu eskalasi" danger />
      <Metric icon={CheckCircle2} label="Selesai bulan ini" value={data?.completedThisMonth} loading={isLoading} note="retur dituntaskan" />
    </section>

    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,.8fr)]">
      <section className="overflow-hidden rounded-xl border border-line bg-white shadow-panel"><div className="flex items-center justify-between border-b border-line px-5 py-4"><div><h3 className="font-semibold text-ink">Antrean prioritas</h3><p className="mt-0.5 text-xs text-muted">Urut dari tenggat terdekat</p></div><Link to="/retur" className="text-sm font-semibold text-teal-700 hover:text-teal-800">Lihat semua</Link></div>
        <div className="divide-y divide-line">{isLoading ? Array.from({ length: 5 }).map((_, i) => <div className="flex gap-4 p-5" key={i}><Skeleton className="h-10 w-10" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-3 w-2/3" /></div></div>) : data?.queue.map((item) => <Link to={`/retur/${item.id}`} key={item.id} className="group grid gap-3 px-5 py-4 transition-colors duration-150 hover:bg-slate-50/80 sm:grid-cols-[1fr_auto] sm:items-center"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="font-mono text-xs font-semibold text-muted">{item.code}</span><StatusBadge status={item.status} label={statusLabels[item.status]} />{new Date(item.dueAt) < new Date() && <span className="text-xs font-semibold text-red-600">Terlambat</span>}</div><p className="mt-2 truncate text-sm font-semibold text-ink">{item.product.name} <span className="font-normal text-muted">· {item.customerName}</span></p><p className="mt-1 truncate text-xs text-muted">{item.symptom}</p></div><div className="flex items-center gap-3 text-xs text-muted"><Clock3 className="h-4 w-4" /><span>{formatDate(item.dueAt)}</span><ArrowRight className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" /></div></Link>)}</div>
      </section>

      <section className="rounded-xl border border-line bg-white shadow-panel"><div className="border-b border-line px-5 py-4"><h3 className="font-semibold text-ink">Aktivitas terbaru</h3><p className="mt-0.5 text-xs text-muted">Jejak pembaruan lintas tim</p></div><div className="p-5">{isLoading ? <div className="space-y-5">{Array.from({ length: 5 }).map((_, i) => <Skeleton className="h-12 w-full" key={i} />)}</div> : <div className="relative space-y-5 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-px before:bg-line">{data?.recentActivities.map((activity) => <div className="relative grid grid-cols-[16px_1fr] gap-3" key={activity.id}><span className="mt-1.5 h-3.5 w-3.5 rounded-full border-[3px] border-white bg-teal-600 ring-1 ring-teal-600" /><div><p className="text-sm leading-5 text-ink"><span className="font-semibold">{activity.user.name}</span> {activity.action.toLowerCase()}</p><p className="mt-1 text-xs text-muted">{activity.return.code} · {roleLabels[activity.user.role]} · {formatDate(activity.createdAt, true)}</p></div></div>)}</div>}</div></section>
    </div>
  </div>;
}

function Metric({ icon: Icon, label, value, loading, note, danger }: { icon: typeof TrendingUp; label: string; value?: number; loading: boolean; note: string; danger?: boolean }) {
  return <div className="rounded-xl border border-line bg-white p-5 shadow-panel"><div className="flex items-start justify-between"><div><p className="text-sm font-medium text-muted">{label}</p>{loading ? <Skeleton className="mt-3 h-9 w-16" /> : <p className="mt-2 text-3xl font-semibold tracking-tight text-ink">{value ?? 0}</p>}<p className="mt-1 text-xs text-muted">{note}</p></div><div className={`grid h-10 w-10 place-items-center rounded-xl ${danger ? 'bg-red-50 text-red-600' : 'bg-teal-50 text-teal-700'}`}><Icon className="h-5 w-5" /></div></div></div>;
}

function ErrorState() { return <div className="rounded-xl border border-red-200 bg-red-50 p-6"><h3 className="font-semibold text-red-800">Data operasional belum dapat dimuat</h3><p className="mt-1 text-sm text-red-700">Pastikan API dan PostgreSQL sedang berjalan, lalu muat ulang halaman.</p></div>; }
