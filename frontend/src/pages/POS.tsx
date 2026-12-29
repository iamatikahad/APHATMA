import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { get, post, fmt } from '../lib/api';
import { useAuth } from '../lib/auth';
import { Card, Input, Select, Field, Modal, Badge, ErrorBox, PageHeader, Spinner, Empty } from '../components/ui';
import { Search, Plus, Minus, Trash2, ShoppingCart, Printer, X, Barcode, User, Phone } from 'lucide-react';
import PayMethodSelect from '../components/PayMethodSelect';
import Receipt from '../components/Receipt';

interface CartItem { med_id: number; med_name: string; med_code: string; strength?: string; sale_price: number; qty: number; stock: number }

export default function POS() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [member, setMember] = useState<any>(null);
  const nameEditedRef = useRef(false);
  const [discType, setDiscType] = useState<'NONE' | 'PERCENT' | 'FIXED'>('NONE');
  const [discVal, setDiscVal] = useState('0');
  const [payMethod, setPayMethod] = useState('CASH');
  const [paid, setPaid] = useState('');
  const [extraPays, setExtraPays] = useState<{ method: string; amount: string }[]>([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [lastInvoice, setLastInvoice] = useState<any>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const { data: warehouses } = useQuery({ queryKey: ['warehouses'], queryFn: () => get('/api/warehouses?limit=100') });
  const warehouse = useMemo(() => {
    const list = warehouses?.rows || [];
    return list.find((w: any) => w.branch_id === user?.branch_id && w.is_default === 'Y')
        || list.find((w: any) => w.branch_id === user?.branch_id) || list[0];
  }, [warehouses, user]);

  const { data: meds } = useQuery({
    queryKey: ['pos-meds', q, warehouse?.warehouse_id],
    queryFn: () => get(`/api/medicines?limit=50${warehouse?.warehouse_id ? `&warehouse=${warehouse.warehouse_id}` : ''}${q ? `&q=${encodeURIComponent(q)}` : ''}`),
  });

  useEffect(() => { searchRef.current?.focus(); }, []);

  // debounced member lookup by phone — auto-fills name for registered customers
  useEffect(() => {
    const digits = custPhone.replace(/\D/g, '');
    setMember(null);
    if (digits.length < 6) return;
    const t = setTimeout(async () => {
      try {
        const r = await get(`/api/customers/by-phone?phone=${encodeURIComponent(custPhone)}`);
        if (r.row) {
          setMember(r.row);
          if (!nameEditedRef.current) setCustName(r.row.customer_name);
        }
      } catch { /* lookup is best-effort */ }
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [custPhone]);

  const [invOpen, setInvOpen] = useState(false);
  const addMed = (m: any) => {
    const avail = Number(m.stock) || 0;
    if (avail <= 0) { setErr('No sellable stock for ' + m.med_name); return; }
    setCart(c => {
      const ex = c.find(i => i.med_id === m.med_id);
      if (ex) return c.map(i => i.med_id === m.med_id ? { ...i, qty: Math.min(i.qty + 1, Math.min(avail, ex.stock || avail)) } : i);
      return [...c, { med_id: m.med_id, med_name: m.med_name, med_code: m.med_code, strength: m.strength, sale_price: Number(m.sale_price), qty: 1, stock: avail }];
    });
    setQ(''); setErr('');
  };

  const subtotal = cart.reduce((s, i) => s + i.qty * i.sale_price, 0);
  const discAmt = discType === 'PERCENT' ? subtotal * (Number(discVal) || 0) / 100
    : discType === 'FIXED' ? Math.min(Number(discVal) || 0, subtotal) : 0;
  const net = Math.max(0, subtotal - discAmt);
  const payments = useMemo(() => {
    const list = [...extraPays.filter(p => Number(p.amount) > 0).map(p => ({ method: p.method, amount: Number(p.amount) }))];
    const cashAmt = Number(paid) || 0;
    if (payMethod !== 'CASH' || cashAmt > 0 || !list.length) list.push({ method: payMethod, amount: cashAmt });
    return list;
  }, [paid, payMethod, extraPays]);
  const totalPaid = payments.reduce((s, p) => s + p.amount, 0);
  const change = Math.max(0, totalPaid - net);
  const due = Math.max(0, net - totalPaid);

  const checkout = async () => {
    setErr('');
    if (!cart.length) return setErr('Cart is empty');
    if (totalPaid <= 0) return setErr('Enter at least one payment');
    setBusy(true);
    try {
      const r = await post('/api/sales', {
        branch_id: user?.branch_id, warehouse_id: warehouse?.warehouse_id,
        customer_id: member?.customer_id || null,
        customer_name: custName || null, customer_phone: custPhone || null,
        cashier_id: user?.user_id,
        discount_type: discType, discount_value: Number(discVal) || 0,
        items: cart.map(i => ({ med_id: i.med_id, qty: i.qty, rate: i.sale_price })),
        payments,
      });
      setLastInvoice(r.invoice);
      setCart([]); setPaid(''); setExtraPays([]); setDiscVal('0'); setDiscType('NONE');
      setCustName(''); setCustPhone(''); setMember(null); nameEditedRef.current = false;
      qc.invalidateQueries({ queryKey: ['pos-meds'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      setInvOpen(true);
    } catch (e: any) { setErr(e.message); }
    finally { setBusy(false); }
  };

  const onSearchKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && meds?.rows?.length === 1) addMed(meds.rows[0]);
    if (e.key === 'F2') { e.preventDefault(); checkout(); }
  };

  return (
    <div>
      <PageHeader title="Point of Sale" sub="Fast pharmacy billing — barcode scanner supported (scan = Enter)" />
      <div className="grid gap-4 xl:grid-cols-5">
        {/* left: search + results */}
        <div className="xl:col-span-3">
          <Card className="p-4">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input ref={searchRef} value={q} onChange={e => setQ(e.target.value)} onKeyDown={onSearchKey}
                placeholder="Search medicine, generic, barcode… (Enter adds if single match)" className="!py-3 pl-10 text-base" />
              <Barcode size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300" />
            </div>
          </Card>
          <Card className="mt-3 max-h-[55vh] overflow-y-auto">
            {!meds && <Spinner />}
            {meds?.rows?.length === 0 && <Empty msg="No medicines found" />}
            <table className="w-full">
              <thead className="sticky top-0 bg-white"><tr className="border-b border-slate-200">
                <th className="th">Medicine</th><th className="th">Generic</th><th className="th">Mfr</th><th className="th text-right">Stock</th><th className="th text-right">Price</th><th className="th"></th>
              </tr></thead>
              <tbody className="divide-y divide-slate-50">
                {(meds?.rows || []).map((m: any) => (
                  <tr key={m.med_id} className="cursor-pointer hover:bg-brand-50/60" onClick={() => addMed(m)}>
                    <td className="td"><div className="font-semibold text-navy-900">{m.med_name}</div><div className="text-xs text-slate-400">{m.med_code} {m.strength && `· ${m.strength}`}</div></td>
                    <td className="td text-slate-500">{m.generic_master || m.generic_name}</td>
                    <td className="td text-slate-500">{m.manufacturer_name}</td>
                    <td className="td text-right"><Badge tone={m.stock <= (m.reorder_level || 0) ? 'amber' : 'green'}>{m.stock}</Badge></td>
                    <td className="td text-right font-semibold">{fmt(m.sale_price)}</td>
                    <td className="td"><button className="btn-emerald !px-2.5 !py-1"><Plus size={15} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>

        {/* right: cart + payment */}
        <div className="xl:col-span-2">
          <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* header */}
            <div className="bg-gradient-to-r from-navy-800 to-navy-700 px-4 py-3.5 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15"><ShoppingCart size={18} /></div>
                  <div>
                    <div className="text-sm font-bold leading-tight">Current Sale</div>
                    <div className="text-[11px] text-navy-200">{user?.full_name} · {user?.role_name}</div>
                  </div>
                </div>
                <Badge tone="blue">{cart.length} item{cart.length === 1 ? '' : 's'}</Badge>
              </div>
            </div>

            {/* customer — fast manual entry with member auto-fill */}
            <div className="border-b border-slate-100 bg-brand-50/50 px-4 py-3">
              <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                <User size={12} /> Customer <span className="font-normal normal-case text-slate-400">(optional)</span>
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="relative">
                  <User size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input className="input !py-2 pl-9" placeholder="Customer name"
                    value={custName}
                    onChange={e => { setCustName(e.target.value); nameEditedRef.current = true; }} />
                </div>
                <div className="relative">
                  <Phone size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input className="input !py-2 pl-9" placeholder="Phone (member auto-fill)" inputMode="tel"
                    value={custPhone}
                    onChange={e => { setCustPhone(e.target.value); nameEditedRef.current = false; setMember(null); }} />
                </div>
              </div>
              {member && (
                <div className="mt-2 flex items-center gap-2 rounded-lg border border-brand-200 bg-white px-3 py-1.5 text-xs">
                  <Badge tone="green">Member</Badge>
                  <span className="truncate text-slate-600">{member.customer_name}{member.customer_code ? ` · ${member.customer_code}` : ''}</span>
                </div>
              )}
            </div>

            {/* cart items */}
            <div className="max-h-64 flex-1 overflow-y-auto">
              {cart.length === 0 && (
                <div className="flex h-full min-h-32 flex-col items-center justify-center gap-2 text-slate-400">
                  <ShoppingCart size={28} className="text-slate-300" />
                  <div className="text-sm">Scan or search medicines to add</div>
                </div>
              )}
              {cart.map((i, idx) => (
                <div key={i.med_id} className="group flex items-center gap-3 border-b border-slate-50 px-4 py-3 transition hover:bg-slate-50/70">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-navy-50 text-[11px] font-bold text-navy-600">{idx + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-slate-800">{i.med_name}</div>
                    <div className="text-xs text-slate-400">{fmt(i.sale_price)} each · stock {i.stock}</div>
                  </div>
                  <div className="flex items-center gap-0.5 rounded-lg border border-slate-200 bg-white p-0.5">
                    <button className="rounded-md p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-40" disabled={i.qty <= 1}
                      onClick={() => setCart(c => c.map(x => x.med_id === i.med_id ? { ...x, qty: Math.max(1, x.qty - 1) } : x))}><Minus size={13} /></button>
                    <input className="w-10 bg-transparent py-1 text-center text-sm font-semibold outline-none" value={i.qty}
                      onChange={e => setCart(c => c.map(x => x.med_id === i.med_id ? { ...x, qty: Math.max(1, Math.min(Number(e.target.value) || 1, x.stock || 99999)) } : x))} />
                    <button className="rounded-md p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-40" disabled={i.qty >= (i.stock || 99999)}
                      onClick={() => setCart(c => c.map(x => x.med_id === i.med_id ? { ...x, qty: Math.min(x.stock || 99999, x.qty + 1) } : x))}><Plus size={13} /></button>
                  </div>
                  <div className="w-20 text-right text-sm font-bold text-navy-900">{fmt(i.qty * i.sale_price)}</div>
                  <button className="rounded-md p-1.5 text-slate-300 transition hover:bg-red-50 hover:text-red-500"
                    onClick={() => setCart(c => c.filter(x => x.med_id !== i.med_id))}><Trash2 size={15} /></button>
                </div>
              ))}
            </div>

            {/* totals */}
            <div className="border-t border-slate-100 px-4 py-3">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span className="font-medium text-slate-700">{fmt(subtotal)}</span></div>
                <div className="flex items-center gap-2">
                  <Select value={discType} onChange={e => setDiscType(e.target.value as any)} className="!w-32 !py-1.5 text-xs">
                    <option value="NONE">No discount</option><option value="PERCENT">% Percent</option><option value="FIXED">৳ Fixed</option>
                  </Select>
                  <Input value={discVal} onChange={e => setDiscVal(e.target.value)} className="!w-24 !py-1.5 text-right" disabled={discType === 'NONE'} placeholder="0" />
                  <span className="flex-1 text-right text-xs text-slate-400">Disc: {fmt(discAmt)}</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-navy-800 px-3.5 py-2.5 text-white">
                  <span className="text-sm font-medium">Net Payable</span>
                  <span className="text-lg font-bold">{fmt(net)}</span>
                </div>
              </div>
            </div>

            {/* payment */}
            <div className="border-t border-slate-100 px-4 py-3">
              <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-500">Payment</div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label !mb-1">Method</label>
                  <PayMethodSelect value={payMethod} onChange={setPayMethod} />
                </div>
                <div>
                  <label className="label !mb-1">Amount Paid</label>
                  <Input value={paid} onChange={e => setPaid(e.target.value)} placeholder="0.00" inputMode="decimal" />
                </div>
              </div>
              {extraPays.map((p, i) => (
                <div key={i} className="mt-2 flex gap-2">
                  <PayMethodSelect value={p.method} onChange={(v: string) => setExtraPays(x => x.map((y, j) => j === i ? { ...y, method: v } : y))} className="!w-36" />
                  <Input value={p.amount} onChange={e => setExtraPays(x => x.map((y, j) => j === i ? { ...y, amount: e.target.value } : y))} placeholder="Amount" />
                  <button className="btn-ghost !px-2 text-red-500" onClick={() => setExtraPays(x => x.filter((_, j) => j !== i))}><X size={15} /></button>
                </div>
              ))}
              <button className="btn-outline mt-2 w-full !py-1.5 text-xs" onClick={() => setExtraPays(x => [...x, { method: 'CASH', amount: '' }])}>+ Split payment</button>
              <div className="mt-3 space-y-1 rounded-lg bg-slate-50 px-3 py-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Paid</span><span className="font-semibold text-slate-700">{fmt(totalPaid)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Change</span><span className={`font-bold ${change > 0 ? 'text-brand-600' : 'text-slate-400'}`}>{fmt(change)}</span></div>
                {due > 0 && <div className="flex justify-between"><span className="text-slate-500">Due</span><span className="font-bold text-amber-600">{fmt(due)}</span></div>}
              </div>
              <ErrorBox msg={err} />
              <button className="btn-emerald mt-3 w-full !py-3 text-base shadow-md shadow-brand-600/20" onClick={checkout} disabled={busy || !cart.length}>
                {busy ? 'Processing…' : `Complete Sale ${fmt(net)} (F2)`}
              </button>
            </div>
          </div>
        </div>
      </div>

      <InvoiceModal open={invOpen} onClose={() => setInvOpen(false)} invoice={lastInvoice} />
    </div>
  );
}

function InvoiceModal({ open, onClose, invoice }: { open: boolean; onClose: () => void; invoice: string | null }) {
  const { data, isLoading } = useQuery({
    queryKey: ['invoice', invoice], enabled: !!invoice && open,
    queryFn: () => get(`/api/invoices/${invoice}`),
  });
  if (!open) return null;
  const h = data?.header, lines = data?.lines || [], pays = data?.payments || [];
  return (
    <Modal open={open} onClose={onClose} title={`Invoice ${invoice}`} wide>
      {isLoading && <Spinner />}
      {h && <Receipt header={h} lines={lines} payments={pays} />}
      <div className="no-print mt-4 flex justify-end gap-2">
        <button className="btn-outline" onClick={onClose}>Close</button>
        <button className="btn-primary" onClick={() => window.print()}><Printer size={15} /> Print Receipt</button>
      </div>
    </Modal>
  );
}
