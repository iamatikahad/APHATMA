import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken, getRefresh, setRefresh, clearToken, BASE } from './api';

export interface User { user_id: number; username: string; full_name: string; role_name: string; branch_id: number; is_active: string }

const Ctx = createContext<{ user: User | null; loading: boolean; login: (u: string, p: string) => Promise<void>; logout: () => void; setSession: (t: string, r: string, u: User) => void }>({
  user: null, loading: true, login: async () => {}, logout: () => {}, setSession: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) { setLoading(false); return; }
    api<{ user: User }>('/api/auth/me').then(r => setUser(r.user)).catch(() => { clearToken(); setUser(null); }).finally(() => setLoading(false));
  }, []);

  const login = async (username: string, password: string) => {
    const r = await api<{ token: string; refreshToken: string; user: User }>('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
    setToken(r.token); setRefresh(r.refreshToken); setUser(r.user);
  };
  const logout = () => {
    const rt = getRefresh();
    if (rt) fetch(BASE + '/api/auth/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken: rt }) }).catch(() => {});
    clearToken(); setUser(null); window.location.href = '/login';
  };
  const setSession = (t: string, r: string, u: User) => { setToken(t); setRefresh(r); setUser(u); };

  return <Ctx.Provider value={{ user, loading, login, logout, setSession }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
