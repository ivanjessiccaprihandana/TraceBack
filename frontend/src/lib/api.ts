export const API_URL = import.meta.env?.VITE_API_URL ?? 'http://localhost:3000/api';

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('traceback_token');
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    const message = Array.isArray(payload?.message) ? payload.message[0] : payload?.message;
    throw new ApiError(message ?? 'Terjadi kesalahan. Silakan coba lagi.', response.status);
  }
  return response.json();
}

export function mediaUrl(url: string) {
  if (url.startsWith('http')) return url;
  return `${API_URL.replace(/\/api$/, '')}${url}`;
}
