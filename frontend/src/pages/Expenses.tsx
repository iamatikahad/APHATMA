import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { get, post, fmt, fmtDate } from '../lib/api';
import { Card, PageHeader, Table, Th, Td, Input, Select, Field, Modal, Badge, Empty, Spinner, ErrorBox } from '../components/ui';
import { Plus, Search } from 'lucide-react';
import { useLookup } from '../components/MasterPage';
import PayMethodSelect from '../components/PayMethodSelect';
import LookupSelect from '../components/LookupSelect';
import { useAuth } from '../lib/auth';

export default function Expenses() {
  const qc = useQueryClient();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [cat, setCat] = useState('');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<any>({ exp_cat_id: '', amount: '', exp_date: new Date().toISOString().slice(0, 10), payment_method: 'CASH', account_id: '', description: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['expenses', from, to, cat],
    queryFn: () => get(`/api/expenses?limit=300${from ? `&from=${from}` : ''}${to ? `&to=${to}` : ''}${cat ? `&cat=${cat}` : ''}`),
  });
  const cats = useLookup('/api/expense-categories');
  const accounts = useLookup('/api/accounts');
  const branches = useLookup('/api/branches');
  const { user } = useAuth();

  const rows = (data?.rows || []).filter((r: any) => !q || (r.description || '').toLowerCase().includes(q.toLowerCase()) || (r.cat_name || '').toLowerCase().includes(q.toLowerCase()));
  const total = rows.reduce((s: number, r: any) => s + Number(r.amount || 0), 0);

  const openModal = () => { setForm({ exp_cat_id: '', amount: '', exp_date: new Date().toISOString().slice(0, 10), payment_method: 'CASH', account_id: '', description: '' }); setErr(''); setOpen(true); };
  const submit = async () => {
    setErr(''); setBusy(true);
    if (!(Number(form.amount) > 0)) { setErr('Enter a positive amount'); setBusy(false); return; }
    try {
      await post('/api/expenses', { ...form, amount: Number(form.amount), branch_id: form.branch_id || undefined, exp_cat_id: Number(form.exp_cat_id), account_id: form.account_id ? Number(form.account_id) : null });
      setOpen(false); qc.invalidateQueries({ queryKey: ['expenses'] }); qc.invalidateQueries({ queryKey: ['dashboard'] });
    } catch (e: any) { setErr(e.message); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader title="Expense Management" sub={`Total shown: ${fmt(total)}`}
        actions={<button className="btn-emerald" onClick={openModal}><Plus size={16} /> Add Expense</button>} />
      <Card>
        <div className="flex flex-wrap gap-3 border-b border-slate-100 p-3">
          <Input type="date" value={from} onChange={e => setFrom(e.target.value)} className="!w-40" />
          <Input type="date" value={to} onChange={e => setTo(e.target.value)} className="!w-40" />
          <Select value={cat} onChange={e => setCat(e.target.value)} className="!w-48"><option value="">All categories</option>{cats.map((c: any) => <option key={c.exp_cat_id} value={c.exp_cat_id}>{c.cat_name}</option>)}</Select>
          <div className="relative ml-auto w-full max-w-xs"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input className="!py-2 pl-9" placeholder="Search…" value={q} onChange={e => setQ(e.target.value)} /></div>
        </div>
        {isLoading ? <Spinner /> : (
          <Table head={<><Th>Date</Th><Th>Category</Th><Th>Description</Th><Th>Branch</Th><Th>Method</Th><Th className="text-right">Amount</Th></>}>
            {rows.map((r: any) => (
              <tr key={r.exp_id} className="hover:bg-slate-50">
                <Td>{fmtDate(r.exp_date)}</Td>
                <Td><Badge tone="navy">{r.cat_name}</Badge></Td>
                <Td className="max-w-64 truncate">{r.description}</Td>
                <Td>{r.branch_name || '-'}</Td>
                <Td>{r.payment_method}</Td>
                <Td className="text-right font-semibold">{fmt(r.amount)}</Td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={6}><Empty /></td></tr>}
          </Table>
        )}
      </Card>
      <Modal open={open} onClose={() => setOpen(false)} title="New Expense">
        <ErrorBox msg={err} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Category *">
            <LookupSelect endpoint="/api/expense-categories" valueKey="exp_cat_id" labelKey="cat_name"
              value={form.exp_cat_id} placeholder="Category…"
              onChange={(v: string) => setForm({ ...form, exp_cat_id: v })}
              fields={[{ key: 'cat_name', label: 'Category Name', required: true }, { key: 'status', label: 'Status', type: 'select', options: [{ value: 'A', label: 'Active' }, { value: 'I', label: 'Inactive' }] }]} />
          </Field>
          <Field label="Date"><Input type="date" value={form.exp_date} onChange={e => setForm({ ...form, exp_date: e.target.value })} /></Field>
          <Field label="Amount *"><Input type="number" step="any" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} /></Field>
          <Field label="Payment Method">
            <PayMethodSelect value={form.payment_method} onChange={(v: string) => setForm({ ...form, payment_method: v })} />
          </Field>
          <Field label="GL Account (optional)">
            <Select value={form.account_id} onChange={e => setForm({ ...form, account_id: e.target.value })}>
              <option value="">Auto (from payment method)</option>{accounts.filter((a: any) => a.account_type === 'ASSET' && a.is_group === 'N' && ['CASH', 'BANK', 'CARD', 'MOBILE'].includes(a.sub_type)).map((a: any) => <option key={a.account_id} value={a.account_id}>{a.account_code} {a.account_name}</option>)}
            </Select>
          </Field>
          <Field label="Branch">
            <Select value={form.branch_id} onChange={e => setForm({ ...form, branch_id: e.target.value })}>
              <option value="">Default</option>{branches.map((b: any) => <option key={b.branch_id} value={b.branch_id}>{b.branch_name}</option>)}
            </Select>
          </Field>
          <Field label="Description" className="col-span-2"><Input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></Field>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn-outline" onClick={() => setOpen(false)}>Cancel</button>
          <button className="btn-emerald" onClick={submit} disabled={busy || !form.exp_cat_id || !form.amount}>{busy ? 'Saving…' : 'Save Expense'}</button>
        </div>
      </Modal>
    </div>
  );
}
