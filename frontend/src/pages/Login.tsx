import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pill, Lock, User } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { ErrorBox, Input } from '../components/ui';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [u, setU] = useState('admin');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { await login(u, p); nav('/'); }
    catch (ex: any) { setErr(ex.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-950 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center text-white">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-brand-600 shadow-lg">
            <Pill size={28} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">A Pharma ERP</h1>
          <p className="mt-1 text-sm text-slate-400">Pharmacy Management System</p>
          <p className="mt-1 text-[11px] font-medium uppercase tracking-widest text-slate-500">Enterprise Edition · v1.1.0</p>
        </div>
        <form onSubmit={submit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xl">
          <h2 className="mb-5 text-base font-bold text-navy-900">Sign in to your account</h2>
          <ErrorBox msg={err} />
          <div className="mb-4">
            <label className="label">Username</label>
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input className="pl-9" value={u} onChange={e => setU(e.target.value)} autoFocus />
            </div>
          </div>
          <div className="mb-6">
            <label className="label">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input className="pl-9" type="password" value={p} onChange={e => setP(e.target.value)} />
            </div>
          </div>
          <button className="btn-emerald h-10 w-full text-[15px]" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <div className="mt-6 text-center">
          <p className="text-xs font-medium text-slate-400">Powered by Kignature LLC</p>
          <p className="mt-0.5 text-[11px] text-slate-500">© 2026 Kignature LLC. All Rights Reserved.</p>
        </div>
      </div>
    </div>
  );
}
