import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { get, post, fmt, fmtDate } from '../lib/api';
import { Card, PageHeader, Table, Th, Td, Input, Select, Field, Modal, Badge, Empty, Spinner, ErrorBox, Tabs } from '../components/ui';
import { Plus, Search, ArrowLeftRight } from 'lucide-react';
import { useLookup } from '../components/MasterPage';

export default function Inventory() {
  const [tab, setTab] = useState('stock');
  return (
    <div>
      <PageHeader title="Inventory Management" sub="Batch-wise stock, ledger, expiry and adjustments" />
      <Tabs active={tab} onChange={setTab} tabs={[
        { id: 'stock', label: 'Stock by Batch' }, { id: 'valuation', label: 'Valuation' },
        { id: 'ledger', label: 'Stock Ledger' }, { id: 'expiry', label: 'Expiry Report' },
        { id: 'low', label: 'Low Stock' }, { id: 'adjust', label: 'Adjustments' },
      ]} />
      {tab === 'stock' && <StockTab />}
      {tab === 'valuation' && <ValuationTab />}
      {tab === 'ledger' && <LedgerTab />}
      {tab === 'expiry' && <ExpiryTab />}
      {tab === 'low' && <LowStockTab />}
      {tab === 'adjust' && <AdjustTab />}
    </div>
  );
}

function StockTab() {
  const [q, setQ] = useState('');
  const [wh, setWh] = useState('');
  const { data, isLoading } = useQuery({ queryKey: ['inv-stock', q, wh], queryFn: () => get(`/api/inventory/stock?limit=500${q ? `&q=${encodeURIComponent(q)}` : ''}${wh ? `&warehouse=${wh}` : ''}`) });
  const warehouses = useLookup('/api/warehouses');
  const rows = data?.rows || [];
  return (
    <Card>
      <div className="flex flex-wrap gap-3 border-b border-slate-100 p-3">
        <div className="relative w-full max-w-sm"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input className="!py-2 pl-9" placeholder="Medicine or batch…" value={q} onChange={e => setQ(e.target.value)} /></div>
        <Select value={wh} onChange={e => setWh(e.target.value)} className="!w-52"><option value="">All warehouses</option>{warehouses.map((w: any) => <option key={w.warehouse_id} value={w.warehouse_id}>{w.warehouse_name}</option>)}</Select>
      </div>
      {isLoading ? <Spinner /> : (
        <Table head={<><Th>Medicine</Th><Th>Batch</Th><Th>Expiry</Th><Th>Warehouse</Th><Th className="text-right">Purchase Rate</Th><Th className="text-right">Sale Price</Th><Th className="text-right">On Hand</Th><Th className="text-right">Value</Th></>}>
          {rows.map((r: any) => (
            <tr key={r.batch_id + '-' + r.warehouse_id} className="hover:bg-slate-50">
              <Td><div className="font-medium text-navy-900">{r.med_name}</div><div className="text-xs text-slate-400">{r.med_code}</div></Td>
              <Td className="font-mono text-xs">{r.batch_no}</Td>
              <Td><Badge tone={new Date(r.expiry_date) < new Date() ? 'red' : new Date(r.expiry_date) < new Date(Date.now() + 90 * 864e5) ? 'amber' : 'green'}>{new Date(r.expiry_date).toLocaleDateString('en-GB')}</Badge></Td>
              <Td>{r.warehouse_name}</Td>
              <Td className="text-right">{fmt(r.purchase_rate)}</Td>
              <Td className="text-right">{fmt(r.sale_price)}</Td>
              <Td className="text-right font-bold">{r.qty_on_hand}</Td>
              <Td className="text-right">{fmt(r.qty_on_hand * r.purchase_rate)}</Td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={8}><Empty /></td></tr>}
        </Table>
      )}
    </Card>
  );
}

function ValuationTab() {
  const { data, isLoading } = useQuery({ queryKey: ['inv-val'], queryFn: () => get('/api/inventory/valuation') });
  const total = (data?.rows || []).reduce((s: number, r: any) => s + Number(r.value || 0), 0);
  return (
    <Card>
      <div className="border-b border-slate-100 px-4 py-3 text-sm font-bold text-navy-900">Stock Valuation (at purchase cost) — Total: {fmt(total)}</div>
      {isLoading ? <Spinner /> : (
        <Table head={<><Th>Warehouse</Th><Th className="text-right">Medicines</Th><Th className="text-right">Batches</Th><Th className="text-right">Qty</Th><Th className="text-right">Value</Th></>}>
          {(data?.rows || []).map((r: any, i: number) => (
            <tr key={i}><Td className="font-medium">{r.warehouse_name}</Td><Td className="text-right">{r.medicines}</Td><Td className="text-right">{r.batches}</Td><Td className="text-right">{r.qty}</Td><Td className="text-right font-bold">{fmt(r.value)}</Td></tr>
          ))}
          {!(data?.rows || []).length && <tr><td colSpan={5}><Empty /></td></tr>}
        </Table>
      )}
    </Card>
  );
}

function LedgerTab() {
  const [med, setMed] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const medicines = useLookup('/api/medicines');
  const { data, isLoading } = useQuery({ queryKey: ['inv-ledger', med, from, to], queryFn: () => get(`/api/inventory/ledger?limit=500${med ? `&med=${med}` : ''}${from ? `&from=${from}` : ''}${to ? `&to=${to}` : ''}`) });
  return (
    <Card>
      <div className="flex flex-wrap gap-3 border-b border-slate-100 p-3">
        <Select value={med} onChange={e => setMed(e.target.value)} className="!w-64"><option value="">All medicines</option>{medicines.map((m: any) => <option key={m.med_id} value={m.med_id}>{m.med_name}</option>)}</Select>
        <Input type="date" value={from} onChange={e => setFrom(e.target.value)} className="!w-40" />
        <Input type="date" value={to} onChange={e => setTo(e.target.value)} className="!w-40" />
      </div>
      {isLoading ? <Spinner /> : (
        <Table head={<><Th>Date</Th><Th>Medicine</Th><Th>Batch</Th><Th>Warehouse</Th><Th>Type</Th><Th>Ref</Th><Th className="text-right">Qty</Th><Th className="text-right">Rate</Th><Th className="text-right">Balance</Th><Th>Narration</Th></>}>
          {(data?.rows || []).map((r: any) => (
            <tr key={r.ledger_id} className="hover:bg-slate-50">
              <Td>{new Date(r.trans_date).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</Td>
              <Td className="font-medium">{r.med_name}</Td>
              <Td className="font-mono text-xs">{r.batch_no}</Td>
              <Td>{r.warehouse_name}</Td>
              <Td><Badge tone={r.trans_type === 'IN' ? 'green' : 'red'}>{r.trans_type}</Badge></Td>
              <Td className="text-xs text-slate-500">{r.ref_type} {r.ref_no}</Td>
              <Td className="text-right font-semibold">{r.qty}</Td>
              <Td className="text-right">{fmt(r.rate)}</Td>
              <Td className="text-right">{r.balance_qty}</Td>
              <Td className="max-w-48 truncate text-slate-500">{r.narration}</Td>
            </tr>
          ))}
          {!(data?.rows || []).length && <tr><td colSpan={10}><Empty /></td></tr>}
        </Table>
      )}
    </Card>
  );
}

function ExpiryTab() {
  const { data, isLoading } = useQuery({ queryKey: ['inv-expiry'], queryFn: () => get('/api/inventory/expiry') });
  const rows = data?.rows || [];
  return (
    <Card>
      {isLoading ? <Spinner /> : (
        <Table head={<><Th>Medicine</Th><Th>Batch</Th><Th>Expiry</Th><Th className="text-right">Qty</Th><Th>Status</Th></>}>
          {rows.map((r: any) => (
            <tr key={r.batch_id} className="hover:bg-slate-50">
              <Td className="font-medium">{r.med_name}<div className="text-xs text-slate-400">{r.med_code}</div></Td>
              <Td className="font-mono text-xs">{r.batch_no}</Td>
              <Td>{new Date(r.expiry_date).toLocaleDateString('en-GB')}</Td>
              <Td className="text-right font-bold">{r.qty}</Td>
              <Td><Badge tone={r.status === 'EXPIRED' ? 'red' : r.status === 'NEAR EXPIRY' ? 'amber' : 'green'}>{r.status}</Badge></Td>
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={5}><Empty msg="No stock with expiry" /></td></tr>}
        </Table>
      )}
    </Card>
  );
}

function LowStockTab() {
  const { data, isLoading } = useQuery({ queryKey: ['inv-low'], queryFn: () => get('/api/inventory/low-stock') });
  return (
    <Card>
      {isLoading ? <Spinner /> : (
        <Table head={<><Th>Code</Th><Th>Medicine</Th><Th>Strength</Th><Th className="text-right">Reorder Level</Th><Th className="text-right">Current Stock</Th><Th>Shortfall</Th></>}>
          {(data?.rows || []).map((r: any) => (
            <tr key={r.med_id} className="hover:bg-slate-50">
              <Td className="font-mono text-xs">{r.med_code}</Td>
              <Td className="font-medium">{r.med_name}</Td>
              <Td>{r.strength}</Td>
              <Td className="text-right">{r.reorder_level}</Td>
              <Td className="text-right"><Badge tone="amber">{r.stock}</Badge></Td>
              <Td className="text-red-600 font-semibold">{Math.max(0, r.reorder_level - r.stock)}</Td>
            </tr>
          ))}
          {!(data?.rows || []).length && <tr><td colSpan={6}><Empty msg="All stock levels OK" /></td></tr>}
        </Table>
      )}
    </Card>
  );
}

function AdjustTab() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [whId, setWhId] = useState('');
  const [adjType, setAdjType] = useState('ADJUST');
  const [toWh, setToWh] = useState('');
  const [reason, setReason] = useState('');
  const [items, setItems] = useState<any[]>([]);
  const { data: adjs, isLoading } = useQuery({ queryKey: ['adjustments'], queryFn: () => get('/api/adjustments') });
  const warehouses = useLookup('/api/warehouses');
  const medicines = useLookup('/api/medicines');
  const { data: stock } = useQuery({ queryKey: ['wh-stock', whId], enabled: !!whId, queryFn: () => get(`/api/inventory/stock?limit=500&warehouse=${whId}`) });

  const whName = (id: any) => warehouses.find((w: any) => w.warehouse_id === Number(id))?.warehouse_name || id || '-';
  const submit = async () => {
    setErr('');
    if (!whId || !items.length) return setErr('Warehouse and items required');
    if (adjType === 'TRANSFER' && !toWh) return setErr('Select destination warehouse for transfer');
    const bad = items.find((i: any) => !i.med_id || !i.batch_id || !(Number(i.qty) !== 0));
    if (bad) return setErr('Every item needs a medicine, batch and non-zero quantity');
    if (adjType !== 'ADJUST' && items.some((i: any) => Number(i.qty) <= 0)) return setErr('Quantity must be positive for this adjustment type');
    setBusy(true);
    try {
      await post('/api/adjustments', { warehouse_id: Number(whId), adj_type: adjType, to_warehouse_id: toWh ? Number(toWh) : null, reason,
        items: items.map((i: any) => ({ med_id: Number(i.med_id), batch_id: Number(i.batch_id), qty: Number(i.qty), rate: Number(i.rate) || 0 })) });
      setOpen(false); setItems([]); qc.invalidateQueries({ queryKey: ['adjustments'] }); qc.invalidateQueries({ queryKey: ['inv-stock'] });
    } catch (e: any) { setErr(e.message); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <div className="mb-3 flex justify-end"><button className="btn-emerald" onClick={() => setOpen(true)}><Plus size={16} /> New Adjustment / Transfer</button></div>
      <Card>
        {isLoading ? <Spinner /> : (
          <Table head={<><Th>Type</Th><Th>Warehouse</Th><Th>To Warehouse</Th><Th>Reason</Th><Th>Status</Th></>}>
            {(adjs?.rows || []).map((a: any) => (
              <tr key={a.adj_id}><Td><Badge tone="navy">{a.adj_type}</Badge></Td><Td>{whName(a.warehouse_id)}</Td><Td>{whName(a.to_warehouse_id)}</Td><Td>{a.reason}</Td><Td><Badge tone={a.status === 'POSTED' ? 'green' : 'amber'}>{a.status}</Badge></Td></tr>
            ))}
            {!(adjs?.rows || []).length && <tr><td colSpan={5}><Empty msg="No adjustments" /></td></tr>}
          </Table>
        )}
      </Card>
      <Modal open={open} onClose={() => setOpen(false)} title="Stock Adjustment / Transfer" wide>
        <ErrorBox msg={err} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Field label="Warehouse *"><Select value={whId} onChange={e => { setWhId(e.target.value); setItems([]); }}><option value="">Select…</option>{warehouses.map((w: any) => <option key={w.warehouse_id} value={w.warehouse_id}>{w.warehouse_name}</option>)}</Select></Field>
          <Field label="Type">
            <Select value={adjType} onChange={e => setAdjType(e.target.value)}>
              <option value="ADJUST">Adjustment (+/-)</option><option value="DAMAGED">Damaged write-off</option><option value="EXPIRED">Expired write-off</option><option value="TRANSFER">Transfer</option>
            </Select>
          </Field>
          {adjType === 'TRANSFER' && <Field label="To Warehouse *"><Select value={toWh} onChange={e => setToWh(e.target.value)}><option value="">Select…</option>{warehouses.filter((w: any) => w.warehouse_id !== Number(whId)).map((w: any) => <option key={w.warehouse_id} value={w.warehouse_id}>{w.warehouse_name}</option>)}</Select></Field>}
          <Field label="Reason"><Input value={reason} onChange={e => setReason(e.target.value)} /></Field>
        </div>
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between"><h4 className="text-sm font-bold text-navy-900">Items</h4>
            <button className="btn-outline !py-1 !text-xs" onClick={() => setItems(x => [...x, { med_id: '', batch_id: '', qty: 1, rate: 0 }])}><Plus size={13} /> Add</button></div>
          {items.map((it, i) => {
            const batches = (stock?.rows || []).filter((s: any) => s.med_id === Number(it.med_id));
            const m = medicines.find((x: any) => x.med_id === Number(it.med_id));
            return (
              <div key={i} className="mb-2 grid grid-cols-12 items-end gap-2 rounded-lg border border-slate-200 p-2">
                <Field label="Medicine" className="col-span-4">
                  <Select value={it.med_id} onChange={e => setItems(x => x.map((y, j) => j === i ? { ...y, med_id: e.target.value, batch_id: '' } : y))}>
                    <option value="">Select…</option>{medicines.map((mm: any) => <option key={mm.med_id} value={mm.med_id}>{mm.med_name}</option>)}
                  </Select>
                </Field>
                <Field label="Batch" className="col-span-3">
                  <Select value={it.batch_id} onChange={e => { const b = batches.find((bb: any) => bb.batch_id === Number(e.target.value)); setItems(x => x.map((y, j) => j === i ? { ...y, batch_id: e.target.value, rate: b?.purchase_rate || y.rate } : y)); }} disabled={!it.med_id}>
                    <option value="">Select batch…</option>{batches.map((b: any) => <option key={b.batch_id} value={b.batch_id}>{b.batch_no} · exp {new Date(b.expiry_date).toLocaleDateString('en-GB')} · {b.qty_on_hand} left</option>)}
                  </Select>
                </Field>
                <Field label={adjType === 'ADJUST' ? 'Qty (+/-)' : 'Qty'} className="col-span-2"><Input type="number" step="any" value={it.qty} onChange={e => setItems(x => x.map((y, j) => j === i ? { ...y, qty: Number(e.target.value) } : y))} /></Field>
                <Field label="Rate" className="col-span-2"><Input type="number" step="any" value={it.rate} onChange={e => setItems(x => x.map((y, j) => j === i ? { ...y, rate: Number(e.target.value) } : y))} /></Field>
                <div className="col-span-1"><button className="btn-ghost !px-2 text-red-500" onClick={() => setItems(x => x.filter((_, j) => j !== i))}>✕</button></div>
              </div>
            );
          })}
          {!items.length && <div className="py-4 text-center text-sm text-slate-400">Select a warehouse to load batches, then add items</div>}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn-outline" onClick={() => setOpen(false)}>Cancel</button>
          <button className="btn-emerald" onClick={submit} disabled={busy}>{busy ? 'Posting…' : 'Post Adjustment'}</button>
        </div>
      </Modal>
    </div>
  );
}
