import { Component, type ErrorInfo, type ReactNode } from 'react';
import { CircleAlert, RotateCcw } from 'lucide-react';
import { Button } from './ui';

type State = { error: Error | null };

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State { return { error }; }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('TraceBack UI error', error, info.componentStack);
  }

  private recover = () => {
    localStorage.removeItem('traceback_token');
    localStorage.removeItem('traceback_user');
    window.location.assign('/login');
  };

  render() {
    if (!this.state.error) return this.props.children;
    return <main className="grid min-h-screen place-items-center bg-canvas p-6">
      <section className="w-full max-w-md rounded-xl border border-line bg-white p-7 text-center shadow-panel">
        <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-red-50 text-red-600"><CircleAlert className="h-5 w-5" /></div>
        <h1 className="mt-4 text-xl font-semibold text-ink">Halaman gagal dimuat</h1>
        <p className="mt-2 text-sm leading-6 text-muted">Sesi akan dibersihkan agar Anda dapat masuk kembali dengan aman.</p>
        <Button className="mt-6 w-full" onClick={this.recover}><RotateCcw className="h-4 w-4" />Kembali ke halaman masuk</Button>
      </section>
    </main>;
  }
}
