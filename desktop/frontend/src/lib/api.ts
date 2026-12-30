export const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export function getToken() { return localStorage.getItem('aph_token') || ''; }
export function setToken(t: string) { localStorage.setItem('aph_token', t); }
export function getRefresh() { return localStorage.getItem('aph_refresh') || ''; }
export function setRefresh(t: string) { localStorage.setItem('aph_refresh', t); }
export function clearToken() { localStorage.removeItem('aph_token'); localStorage.removeItem('aph_refresh'); }

let refreshing: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  const rt = getRefresh();
  if (!rt) return false;
  try {
    const res = await fetch(BASE + '/api/auth/refresh', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: rt }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    setToken(data.token); setRefresh(data.refreshToken);
    return true;
  } catch { return false; }
}

export async function api<T = any>(path: string, opts: RequestInit = {}, _retried = false): Promise<T> {
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      ...opts,
      headers: {
        'Content-Type': 'application/json',
        ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
        ...(opts.headers || {}),
      },
    });
  } catch {
    throw new Error('Cannot reach the server. Please check your internet connection and try again.');
  }
  if (res.status === 401) {
    if (path.startsWith('/api/auth/') || _retried) { clearToken(); window.location.href = '/login'; throw new Error('Unauthorized'); }
    refreshing = refreshing || tryRefresh().finally(() => { refreshing = null; });
    if (await refreshing) return api<T>(path, opts, true);
    clearToken(); window.location.href = '/login'; throw new Error('Session expired');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export const get = (p: string) => api(p);
export const post = (p: string, body?: any) => api(p, { method: 'POST', body: body ? JSON.stringify(body) : undefined });
export const put = (p: string, body: any) => api(p, { method: 'PUT', body: JSON.stringify(body) });
export const del = (p: string) => api(p, { method: 'DELETE' });

export const fmt = (n: any, sym = '৳') => {
  const v = Number(n) || 0;
  return `${sym}${v.toLocaleString('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
export const fmtDate = (d: any) => d ? new Date(d).toLocaleDateString('en-GB') : '-';
export const fmtDT = (d: any) => d ? new Date(d).toLocaleString('en-GB') : '-';
