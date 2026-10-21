import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Slot } from '@radix-ui/react-slot';
import { LoaderCircle, X } from 'lucide-react';
import React from 'react';
import { cn } from '../lib/utils';

export function Button({ className, variant = 'primary', loading, asChild, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; loading?: boolean; asChild?: boolean }) {
  const styles = cn('inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none', {
    'bg-teal-700 text-white shadow-sm hover:bg-teal-800 active:translate-y-px': variant === 'primary',
    'border border-line bg-white text-ink hover:border-slate-300 hover:bg-slate-50': variant === 'secondary',
    'text-muted hover:bg-black/5 hover:text-ink': variant === 'ghost',
    'bg-red-600 text-white hover:bg-red-700': variant === 'danger',
  }, className);
  if (asChild) return <Slot className={styles} {...props}>{children}</Slot>;
  return <button className={styles} {...props}>{loading && <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" />}{children}</button>;
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) { return <input {...props} className={cn('h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink outline-none transition-colors placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10', props.className)} />; }
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) { return <textarea {...props} className={cn('min-h-24 w-full resize-y rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10', props.className)} />; }
export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) { return <select {...props} className={cn('h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10', props.className)} />; }
export function Label({ children, error }: { children: React.ReactNode; error?: string }) { return <label className="grid gap-1.5 text-sm font-medium text-ink">{children}{error && <span className="text-xs font-normal text-red-600">{error}</span>}</label>; }

const statusStyle: Record<string, string> = {
  SUBMITTED: 'bg-slate-100 text-slate-700 ring-slate-200', RECEIVED: 'bg-blue-50 text-blue-700 ring-blue-200',
  INSPECTION: 'bg-amber-50 text-amber-700 ring-amber-200', REPAIR: 'bg-orange-50 text-orange-700 ring-orange-200',
  REPLACEMENT: 'bg-violet-50 text-violet-700 ring-violet-200', REJECTED: 'bg-red-50 text-red-700 ring-red-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
};
export function StatusBadge({ status, label }: { status: string; label: string }) { return <span className={cn('inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset', statusStyle[status] ?? statusStyle.SUBMITTED)}>{label}</span>; }

export function Skeleton({ className }: { className?: string }) { return <div className={cn('animate-pulse rounded-lg bg-slate-200/70 motion-reduce:animate-none', className)} />; }

export function Sheet({ open, onOpenChange, title, description, children }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; description?: string; children: React.ReactNode }) {
  return <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-ink/25 backdrop-blur-[1px] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in data-[state=closed]:fade-out" />
      <DialogPrimitive.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col border-l border-line bg-canvas shadow-2xl duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right motion-reduce:duration-0">
        <div className="flex items-start justify-between border-b border-line px-6 py-5">
          <div><DialogPrimitive.Title className="text-lg font-semibold text-ink">{title}</DialogPrimitive.Title>{description && <DialogPrimitive.Description className="mt-1 text-sm text-muted">{description}</DialogPrimitive.Description>}</div>
          <DialogPrimitive.Close className="rounded-lg p-2 text-muted transition-colors hover:bg-black/5 hover:text-ink" aria-label="Tutup"><X className="h-5 w-5" /></DialogPrimitive.Close>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>;
}
