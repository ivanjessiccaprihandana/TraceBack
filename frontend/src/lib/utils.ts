import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

export const statusLabels: Record<string, string> = {
  SUBMITTED: 'Diajukan', RECEIVED: 'Diterima gudang', INSPECTION: 'Pemeriksaan',
  REPAIR: 'Perbaikan', REPLACEMENT: 'Penggantian', REJECTED: 'Ditolak', COMPLETED: 'Selesai',
};

export const roleLabels: Record<string, string> = { CS: 'Customer Service', WAREHOUSE: 'Gudang', TECHNICIAN: 'Teknisi', ADMIN: 'Administrator' };

export function formatDate(value: string, withTime = false) {
  return new Intl.DateTimeFormat('id-ID', withTime ? { dateStyle: 'medium', timeStyle: 'short' } : { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value));
}
