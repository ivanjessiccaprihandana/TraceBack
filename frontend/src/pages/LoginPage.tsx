import { Boxes, CheckCircle2, ShieldCheck } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { ApiError } from '../lib/api';
import { Button, Input, Label } from '../components/ui';

export function LoginPage() {
  const { user, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  if (user) return <Navigate to="/" replace />;

  async function submit(event: FormEvent) {
    event.preventDefault(); setLoading(true); setError('');
    try { await login(email, password); } catch (err) { setError(err instanceof ApiError ? err.message : 'Tidak dapat terhubung ke server.'); } finally { setLoading(false); }
  }

  return <div className="grid min-h-screen bg-canvas lg:grid-cols-[1.05fr_.95fr]">
    <section className="relative hidden overflow-hidden bg-[#173b35] p-12 text-white lg:flex lg:flex-col">
      <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" /><div className="absolute -right-8 -top-8 h-48 w-48 rounded-full border border-white/10" />
      <div className="relative flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-white text-teal-800"><Boxes className="h-5 w-5" /></div><span className="text-xl font-bold tracking-tight">TraceBack</span></div>
      <div className="relative my-auto max-w-xl"><p className="mb-5 text-sm font-semibold uppercase tracking-[0.18em] text-teal-100">Return operations, clearly</p><h1 className="text-5xl font-semibold leading-[1.08] tracking-[-0.04em]">Setiap retur punya jejak yang jelas.</h1><p className="mt-6 max-w-lg text-lg leading-8 text-white/70">Satu ruang kerja untuk CS, gudang, teknisi, dan admin—tanpa status yang samar atau stok yang tercecer.</p><div className="mt-10 grid gap-4 text-sm text-white/80"><div className="flex items-center gap-3"><CheckCircle2 className="h-5 w-5 text-teal-100" />Alur status dan tanggung jawab yang terjaga</div><div className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-teal-100" />Hak akses sesuai peran, tercatat sampai detail</div></div></div>
      <p className="relative text-xs text-white/45">Platform operasional internal · Akses terbatas</p>
    </section>
    <section className="flex items-center justify-center p-6 sm:p-10"><div className="w-full max-w-md"><div className="mb-10 flex items-center gap-3 lg:hidden"><div className="grid h-10 w-10 place-items-center rounded-xl bg-teal-700 text-white"><Boxes className="h-5 w-5" /></div><span className="text-xl font-bold">TraceBack</span></div><p className="text-sm font-semibold uppercase tracking-[0.14em] text-teal-700">Portal operasional</p><h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink">Kendalikan setiap proses retur.</h2><p className="mt-3 max-w-sm text-sm leading-6 text-muted">Masuk untuk memantau penerimaan, pemeriksaan unit, keputusan, dan pergerakan stok.</p>
      <form className="mt-8 grid gap-5" onSubmit={submit}><Label>Alamat email<Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="nama@perusahaan.com" required /></Label><Label>Kata sandi<Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" placeholder="Masukkan kata sandi" required /></Label>{error && <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</div>}<Button type="submit" loading={loading} className="mt-1 w-full">Masuk ke TraceBack</Button></form>
      <div className="mt-8 flex items-start gap-3 border-t border-line pt-6"><div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-700"><ShieldCheck className="h-4 w-4" /></div><div><p className="text-sm font-semibold text-ink">Akses aman dan terkontrol</p><p className="mt-1 text-xs leading-5 text-muted">Aktivitas pengguna dan perubahan data tercatat untuk kebutuhan audit operasional.</p></div></div>
    </div></section>
  </div>;
}
