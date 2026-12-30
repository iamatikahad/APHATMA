import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { get, post, fmt } from '../lib/api';
import { useAuth } from '../lib/auth';
import { Card, PageHeader, Table, Th, Td, Input, Select, Field, Modal, Badge, Empty, Spinner, ErrorBox, Tabs } from '../components/ui';
import { Plus, Eye, CheckCircle2, XCircle, Undo2, Search } from 'lucide-react';
import { useLookup } from '../components/MasterPage';
import LookupSelect from '../components/LookupSelect';
import PayMethodSelect from '../components/PayMethodSelect';

interface PItem { med_id: number; med_name: string; batch_no: string; expiry_date: string; qty: number; rate: number; discount: number; tax: number }
const blankItem = (): PItem => ({ med_id: 0, med_name: '', batch_no: '', expiry_date: '', qty: 1, rate: 0, discount: 0, tax: 0 });

export default function Purchases() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [view, setView] = useState<any>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [err, setErr] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['purchases', tab, q],
    queryFn: () => get(`/api/purchases?limit=200${tab !== 'all' ? `&status=${tab}` : ''}`),
  });
  const { data: detail } = useQuery({ queryKey: ['purchase', view?.pur_id], enabled: !!view, queryFn: () => get(`/api/purchases/${view.pur_id}`) });
  const suppliers = useLookup('/api/suppliers');
  const warehouses = useLookup('/api/warehouses');
  const medicines = useLookup('/api/medicines');

  const rows = (data?.rows || []).filter((r: any) => !q || (r.pur_no || '').toLowerCase().includes(q.toLowerCase()) || (r.supplier_name || '').toLowerCase().includes(q.toLowerCase()));

  const act = async (fn: () => Promise<any>) => { try { await fn(); qc.invalidateQueries({ queryKey: ['purchases'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); } catch (e: any) { alert(e.message); } };

  return (
    <div>
      <PageHeader title="Purchase Management" sub="GRN, batch receiving, payments and returns"
        actions={<button className="btn-emerald" onClick={() => setCreateOpen(true)}><Plus size={16} /> New Purchase</button>} />
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-3">
          <Tabs active={tab} onChange={setTab} tabs={[{ id: 'all', label: 'All' }, { id: 'DRAFT', label: 'Draft' }, { id: 'CONFIRMED', label: 'Confirmed' }, { id: 'CANCELLED', label: 'Cancelled' }]} />
          <div className="relative ml-auto w-full max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input className="!py-2 pl-9" placeholder="Search…" value={q} onChange={e => setQ(e.target.value)} />
          </div>
        </div>
        {isLoading ? <Spinner /> : (
          <Table head={<><Th>PO / GRN</Th><Th>Supplier</Th><Th>Date</Th><Th className="text-right">Total</Th><Th className="text-right">Paid</Th><Th className="text-right">Due</Th><Th>Status</Th><Th className="w-40"></Th></>}>
            {rows.map((p: any) => (
              <tr key={p.pur_id} className="hover:bg-slate-50">
                <Td><div className="font-medium text-navy-800">{p.pur_no}</div><div className="text-xs text-slate-400">{p.grn_no || ''}</div></Td>
                <Td>{p.supplier_name}</Td>
                <Td>{new Date(p.pur_date).toLocaleDateString('en-GB')}</Td>
                <Td className="text-right font-medium">{fmt(p.net_amount)}</Td>
                <Td className="text-right">{fmt(p.paid_amount)}</Td>
                <Td className="text-right"><span className={Number(p.due_amount) > 0 ? 'font-semibold text-amber-600' : ''}>{fmt(p.due_amount)}</span></Td>
                <Td><Badge tone={p.status === 'CONFIRMED' ? 'green' : p.status === 'DRAFT' ? 'amber' : 'slate'}>{p.status}</Badge>
                  {p.pay_status && <div className="mt-1"><Badge tone={p.pay_status === 'Paid' ? 'green' : p.pay_status === 'Partial' ? 'amber' : 'red'}>{p.pay_status}</Badge></div>}
                </Td>
                <Td>
                  <div className="flex gap-1">
                    <button className="btn-ghost !px-2 !py-1 text-navy-600" title="View" onClick={() => setView(p)}><Eye size={15} /></button>
                    {p.status === 'DRAFT' && <>
                      <button className="btn-ghost !px-2 !py-1 text-brand-600" title="Confirm (receive stock, full due)" onClick={() => act(() => post(`/api/purchases/${p.pur_id}/confirm`, { payments: [] }))}><CheckCircle2 size={15} /></button>
                      <button className="btn-ghost !px-2 !py-1 text-red-500" title="Cancel" onClick={() => confirm('Cancel this purchase?') && act(() => post(`/api/purchases/${p.pur_id}/cancel`))}><XCircle size={15} /></button>
                    </>}
                  </div>
                </Td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={8}><Empty /></td></tr>}
          </Table>
        )}
      </Card>

      <PurchaseModal open={createOpen} onClose={() => setCreateOpen(false)} suppliers={suppliers} warehouses={warehouses} medicines={medicines} branchId={user?.branch_id} onDone={() => { setCreateOpen(false); qc.invalidateQueries({ queryKey: ['purchases'] }); }} />
      <ViewModal key={view?.pur_id} open={!!view} onClose={() => setView(null)} detail={detail} onReturn={(items: any, reason: any, method: any) => act(async () => { await post(`/api/purchases/${view.pur_id}/return`, { items, reason, refund_method: method }); setView(null); })} />
    </div>
  );
}

function PurchaseModal({ open, onClose, suppliers, warehouses, medicines, branchId, onDone }: any) {
  const [supplierId, setSupplierId] = useState('');
  const [whId, setWhId] = useState('');
  const [purDate, setPurDate] = useState('');
  const [items, setItems] = useState<PItem[]>([blankItem()]);
  const [payMethod, setPayMethod] = useState('CASH');
  const [paid, setPaid] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  // reset payment field every time the form opens — never auto-fill from total
  useEffect(() => { if (open) { setPaid(''); setErr(''); } }, [open]);

  const wh = warehouses.find((w: any) => w.warehouse_id === Number(whId)) || warehouses.find((w: any) => w.branch_id === branchId && w.is_default === 'Y') || warehouses[0];
  const total = items.reduce((s, i) => s + i.qty * i.rate - i.discount + i.tax, 0);

  const setItem = (i: number, patch: Partial<PItem>) => setItems(xs => xs.map((x, j) => j === i ? { ...x, ...patch } : x));

  const submit = async () => {
    setErr('');
    const valid = items.filter(i => i.med_id && i.qty > 0);
    if (!supplierId || !wh || !valid.length) return setErr('Supplier, warehouse and at least one item required');
    setBusy(true);
    try {
      const r = await post('/api/purchases', {
        supplier_id: Number(supplierId), warehouse_id: wh.warehouse_id, pur_date: purDate || undefined,
        items: valid.map(i => ({ med_id: i.med_id, batch_no: i.batch_no, expiry_date: i.expiry_date, qty: i.qty, rate: i.rate, discount: i.discount, tax: i.tax })),
      });
      // confirm immediately; paid blank/0 = full due, otherwise pay entered amount (capped at server net)
      const det = await get(`/api/purchases/${r.pur_id}`);
      const net = Number(det?.header?.net_amount ?? total);
      let payAmt = paid.trim() === '' ? 0 : Number(paid);
      if (!isFinite(payAmt) || payAmt < 0) { setBusy(false); return setErr('Paid amount must be a positive number or 0'); }
      if (payAmt > net) payAmt = net;
      await post(`/api/purchases/${r.pur_id}/confirm`, { payments: payAmt > 0 ? [{ method: payMethod, amount: payAmt }] : [] });
      onDone();
    } catch (e: any) { setErr(e.message); }
    finally { setBusy(false); }
  };

  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title="New Purchase / GRN" wide>
      <ErrorBox msg={err} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Field label="Supplier *" className="col-span-2">
          <LookupSelect endpoint="/api/suppliers" valueKey="supplier_id" labelKey="supplier_name"
            value={supplierId} placeholder="Select or add supplier…"
            onChange={setSupplierId}
            fields={[
              { key: 'supplier_name', label: 'Supplier Name', required: true },
              { key: 'contact_person', label: 'Contact Person' }, { key: 'phone', label: 'Phone' }, { key: 'email', label: 'Email' },
              { key: 'address', label: 'Address', type: 'textarea', full: true },
              { key: 'status', label: 'Status', type: 'select', options: [{ value: 'A', label: 'Active' }, { value: 'I', label: 'Inactive' }] }]} />
        </Field>
        <Field label="Warehouse">
          <Select value={wh?.warehouse_id || ''} onChange={e => setWhId(e.target.value)}>
            {warehouses.map((w: any) => <option key={w.warehouse_id} value={w.warehouse_id}>{w.warehouse_name}</option>)}
          </Select>
        </Field>
        <Field label="Purchase Date"><Input type="date" value={purDate} onChange={e => setPurDate(e.target.value)} /></Field>
      </div>
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <h4 className="text-sm font-bold text-navy-900">Items (batch-wise)</h4>
          <button className="btn-outline !py-1 !text-xs" onClick={() => setItems(x => [...x, blankItem()])}><Plus size={13} /> Add row</button>
        </div>
        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {items.map((it, i) => (
            <div key={i} className="grid grid-cols-12 items-end gap-2 rounded-lg border border-slate-200 p-2">
              <Field label="Medicine" className="col-span-4">
                <Select value={it.med_id} onChange={e => {
                  const m = medicines.find((x: any) => x.med_id === Number(e.target.value));
                  setItem(i, { med_id: Number(e.target.value), med_name: m?.med_name || '', rate: m ? Number(m.purchase_price) : it.rate });
                }}>
                  <option value={0}>Select…</option>
                  {medicines.map((m: any) => <option key={m.med_id} value={m.med_id}>{m.med_name} ({m.med_code})</option>)}
                </Select>
              </Field>
              <Field label="Batch" className="col-span-2"><Input value={it.batch_no} onChange={e => setItem(i, { batch_no: e.target.value })} placeholder="B-001" /></Field>
              <Field label="Expiry" className="col-span-2"><Input type="date" value={it.expiry_date} onChange={e => setItem(i, { expiry_date: e.target.value })} /></Field>
              <Field label="Qty" className="col-span-1"><Input type="number" value={it.qty} onChange={e => setItem(i, { qty: Number(e.target.value) })} /></Field>
              <Field label="Rate" className="col-span-1"><Input type="number" step="any" value={it.rate} onChange={e => setItem(i, { rate: Number(e.target.value) })} /></Field>
              <Field label="Disc" className="col-span-1"><Input type="number" step="any" value={it.discount} onChange={e => setItem(i, { discount: Number(e.target.value) })} /></Field>
              <Field label="Tax" className="col-span-1"><Input type="number" step="any" value={it.tax} onChange={e => setItem(i, { tax: Number(e.target.value) })} /></Field>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div className="flex gap-3">
          <Field label="Payment on confirm">
            <PayMethodSelect value={payMethod} onChange={setPayMethod} />
          </Field>
          <Field label="Paid">
            <Input className="w-36" value={paid} onChange={e => setPaid(e.target.value)} placeholder="0" autoComplete="off" />
          </Field>
          <div className="pb-1 text-xs font-medium">
            {(() => { const pa = paid.trim() === '' ? 0 : (Number(paid) || 0);
              const d = Math.max(0, total - pa);
              const st = pa <= 0 ? `Due — ${fmt(d)}` : pa < total - 0.004 ? `Partial — due ${fmt(d)}` : 'Paid';
              return <span className={st === 'Paid' ? 'text-brand-600' : pa <= 0 ? 'text-red-500' : 'text-amber-600'}>Status: {st}</span>; })()}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500">Purchase Total</div>
          <div className="text-xl font-bold text-navy-900">{fmt(total)}</div>
        </div>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <button className="btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn-emerald" onClick={submit} disabled={busy}>{busy ? 'Saving…' : 'Save & Confirm (receive stock)'}</button>
      </div>
    </Modal>
  );
}

function ViewModal({ open, onClose, detail, onReturn }: any) {
  const [retItems, setRetItems] = useState<Record<number, number>>({});
  const [reason, setReason] = useState('');
  const [method, setMethod] = useState('CASH');
  if (!open) return null;
  const h = detail?.header, lines = detail?.lines || [];
  return (
    <Modal open={open} onClose={onClose} title={`Purchase ${h?.pur_no}`} wide>
      {!detail && <Spinner />}
      {h && (
        <>
          <div className="mb-3 grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
            <div><span className="text-slate-500">Supplier:</span> <b>{h.supplier_name}</b></div>
            <div><span className="text-slate-500">Date:</span> {new Date(h.pur_date).toLocaleDateString('en-GB')}</div>
            <div><span className="text-slate-500">Warehouse:</span> {h.warehouse_name}</div>
            <div><span className="text-slate-500">Status:</span> <Badge tone={h.status === 'CONFIRMED' ? 'green' : 'amber'}>{h.status}</Badge></div>
          </div>
          <Table head={<><Th>Medicine</Th><Th>Batch</Th><Th>Expiry</Th><Th className="text-right">Qty</Th><Th className="text-right">Rate</Th><Th className="text-right">Disc</Th><Th className="text-right">Tax</Th><Th className="text-right">Amount</Th>{h.status === 'CONFIRMED' && <Th className="text-right">Return Qty</Th>}</>}>
            {lines.map((l: any) => (
              <tr key={l.pur_dtl_id}>
                <Td><div className="font-medium">{l.med_name}</div><div className="text-xs text-slate-400">{l.med_code}</div></Td>
                <Td className="font-mono text-xs">{l.batch_no}</Td>
                <Td>{l.expiry_date ? new Date(l.expiry_date).toLocaleDateString('en-GB') : '-'}</Td>
                <Td className="text-right">{l.qty}</Td>
                <Td className="text-right">{fmt(l.purchase_rate)}</Td>
                <Td className="text-right">{fmt(l.discount)}</Td>
                <Td className="text-right">{fmt(l.tax)}</Td>
                <Td className="text-right font-medium">{fmt(l.qty * l.purchase_rate - l.discount + l.tax)}</Td>
                {h.status === 'CONFIRMED' && (
                  <Td className="text-right"><Input className="!w-16 !py-1 text-right" type="number" min="0" max={l.qty} value={retItems[l.pur_dtl_id] || ''} onChange={e => setRetItems({ ...retItems, [l.pur_dtl_id]: Number(e.target.value) })} /></Td>
                )}
              </tr>
            ))}
          </Table>
          <div className="mt-3 ml-auto w-64 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Total</span><span>{fmt(h.total_amount)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Discount</span><span>-{fmt(h.discount_amt)}</span></div>
            <div className="flex justify-between border-t border-slate-200 pt-1 font-bold text-navy-900"><span>Net</span><span>{fmt(h.net_amount)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Paid</span><span>{fmt(h.paid_amount)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Due</span><span className={Number(h.due_amount) > 0 ? 'font-semibold text-amber-600' : ''}>{fmt(h.due_amount)}</span></div>
          </div>
          {h.status === 'CONFIRMED' && (
            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="mb-2 text-sm font-bold text-navy-900">Purchase Return</div>
              <div className="flex flex-wrap gap-2">
                <Input className="min-w-48 flex-1" placeholder="Reason" value={reason} onChange={e => setReason(e.target.value)} />
                <Select value={method} onChange={e => setMethod(e.target.value)} className="!w-36"><option value="CASH">Cash refund</option><option value="CREDIT">Credit to supplier</option></Select>
                <button className="btn-outline !text-red-600" disabled={!Object.values(retItems).some(v => v > 0)}
                  onClick={() => {
                    const items = Object.entries(retItems).filter(([, v]) => v > 0).map(([k, v]) => ({ pur_dtl_id: Number(k), qty: v }));
                    onReturn(items, reason, method);
                  }}><Undo2 size={15} /> Process Return</button>
              </div>
            </div>
          )}
        </>
      )}
    </Modal>
  );
}
