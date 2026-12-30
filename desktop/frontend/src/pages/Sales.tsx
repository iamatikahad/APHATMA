import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { get, post, fmt } from '../lib/api';
import { Card, PageHeader, Table, Th, Td, Input, Select, Field, Modal, Badge, Empty, Spinner, Tabs, ErrorBox } from '../components/ui';
import { Eye, Printer, Undo2, Ban, Search } from 'lucide-react';
import Receipt from '../components/Receipt';

export default function Sales() {
  const qc = useQueryClient();
  const [tab, setTab] = useState('CONFIRMED');
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [view, setView] = useState<any>(null);
  const [retSale, setRetSale] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['sales', tab, from, to],
    queryFn: () => get(`/api/sales?limit=200${tab !== 'all' ? `&status=${tab}` : ''}${from ? `&from=${from}` : ''}${to ? `&to=${to}` : ''}`),
  });
  const { data: detail } = useQuery({ queryKey: ['sale', view?.sal_id], enabled: !!view, queryFn: () => get(`/api/sales/${view.sal_id}`) });
  const { data: retDetail } = useQuery({ queryKey: ['returnable', retSale?.sal_id], enabled: !!retSale, queryFn: () => get(`/api/sales/${retSale.sal_id}/returnable`) });

  const rows = (data?.rows || []).filter((r: any) => !q || (r.inv_no || '').toLowerCase().includes(q.toLowerCase()) || (r.customer_name || '').toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <PageHeader title="Sales & Invoices" sub="All sales transactions" />
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-3">
          <Tabs active={tab} onChange={setTab} tabs={[{ id: 'CONFIRMED', label: 'Confirmed' }, { id: 'DRAFT', label: 'Draft' }, { id: 'CANCELLED', label: 'Cancelled' }, { id: 'all', label: 'All' }]} />
          <Input type="date" value={from} onChange={e => setFrom(e.target.value)} className="!w-40 !py-2" />
          <Input type="date" value={to} onChange={e => setTo(e.target.value)} className="!w-40 !py-2" />
          <div className="relative ml-auto w-full max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input className="!py-2 pl-9" placeholder="Invoice / customer…" value={q} onChange={e => setQ(e.target.value)} />
          </div>
        </div>
        {isLoading ? <Spinner /> : (
          <Table head={<><Th>Invoice</Th><Th>Customer</Th><Th>Cashier</Th><Th>Date</Th><Th className="text-right">Net</Th><Th className="text-right">Paid</Th><Th className="text-right">Due</Th><Th>Status</Th><Th className="w-36"></Th></>}>
            {rows.map((s: any) => (
              <tr key={s.sal_id} className="hover:bg-slate-50">
                <Td className="font-medium text-navy-800">{s.inv_no}</Td>
                <Td>{s.customer_name || 'Walk-in'}</Td>
                <Td className="text-slate-500">{s.cashier}</Td>
                <Td>{new Date(s.sale_date).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</Td>
                <Td className="text-right font-semibold">{fmt(s.net_amount)}</Td>
                <Td className="text-right">{fmt(s.paid_amount)}</Td>
                <Td className="text-right"><span className={Number(s.due_amount) > 0 ? 'font-semibold text-amber-600' : ''}>{fmt(s.due_amount)}</span></Td>
                <Td><Badge tone={s.status === 'CONFIRMED' ? 'green' : s.status === 'CANCELLED' ? 'red' : 'amber'}>{s.status}</Badge></Td>
                <Td>
                  <div className="flex gap-1">
                    <button className="btn-ghost !px-2 !py-1 text-navy-600" title="View invoice" onClick={() => setView(s)}><Eye size={15} /></button>
                    {s.status === 'CONFIRMED' && <>
                      <button className="btn-ghost !px-2 !py-1 text-sky-600" title="Return" onClick={() => setRetSale(s)}><Undo2 size={15} /></button>
                      <button className="btn-ghost !px-2 !py-1 text-red-500" title="Cancel sale" onClick={() => confirm('Cancel this sale? Stock will be restored.') && post(`/api/sales/${s.sal_id}/cancel`, {}).then(() => qc.invalidateQueries({ queryKey: ['sales'] }))}><Ban size={15} /></button>
                    </>}
                  </div>
                </Td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={9}><Empty /></td></tr>}
          </Table>
        )}
      </Card>
      <InvoiceModal open={!!view} onClose={() => setView(null)} detail={detail} />
      <ReturnModal key={retSale?.sal_id} open={!!retSale} onClose={() => setRetSale(null)} sale={retSale} lines={retDetail} onDone={() => { setRetSale(null); qc.invalidateQueries({ queryKey: ['sales'] }); }} />
    </div>
  );
}

export function InvoiceModal({ open, onClose, detail }: any) {
  if (!open) return null;
  const h = detail?.header, lines = detail?.lines || [], pays = detail?.payments || [];
  return (
    <Modal open={open} onClose={onClose} title={`Invoice ${h?.inv_no || ''}`} wide>
      {!detail && <Spinner />}
      {h && <Receipt header={h} lines={lines} payments={pays} />}
      <div className="no-print mt-4 flex justify-end gap-2">
        <button className="btn-outline" onClick={onClose}>Close</button>
        <button className="btn-primary" onClick={() => window.print()}><Printer size={15} /> Print Receipt</button>
      </div>
    </Modal>
  );
}

function ReturnModal({ open, onClose, sale, lines, onDone }: any) {
  const [qtys, setQtys] = useState<Record<number, number>>({});
  const [reason, setReason] = useState('');
  const [method, setMethod] = useState('CASH');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (!open) return null;
  const submit = async () => {
    setErr(''); setBusy(true);
    const items = Object.entries(qtys).filter(([, v]) => Number(v) > 0).map(([k, v]) => ({ sal_dtl_id: Number(k), qty: Number(v) }));
    if (!items.length) { setErr('Select quantities to return'); setBusy(false); return; }
    try { await post(`/api/sales/${sale.sal_id}/return`, { items, reason, refund_method: method }); onDone(); }
    catch (e: any) { setErr(e.message); }
    finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title={`Sales Return — ${sale?.inv_no}`}>
      <ErrorBox msg={err} />
      <Table head={<><Th>Medicine</Th><Th>Batch</Th><Th className="text-right">Sold</Th><Th className="text-right">Returnable</Th><Th className="text-right">Return Qty</Th><Th className="text-right">Rate</Th></>}>
        {(lines?.rows || []).filter((l: any) => l.returnable > 0).map((l: any) => (
          <tr key={l.sal_dtl_id}>
            <Td className="font-medium">{l.med_name}</Td>
            <Td className="font-mono text-xs">{l.batch_no}</Td>
            <Td className="text-right">{l.qty}</Td>
            <Td className="text-right">{l.returnable}</Td>
            <Td className="text-right"><Input className="!w-16 !py-1 text-right" type="number" min="0" max={l.returnable} value={qtys[l.sal_dtl_id] || ''} onChange={e => setQtys({ ...qtys, [l.sal_dtl_id]: Number(e.target.value) })} /></Td>
            <Td className="text-right">{fmt(l.rate)}</Td>
          </tr>
        ))}
      </Table>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Field label="Reason"><Input value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g. Damaged, wrong item" /></Field>
        <Field label="Refund Method">
          <Select value={method} onChange={e => setMethod(e.target.value)}>
            <option value="CASH">Cash refund</option><option value="CREDIT">Credit to customer</option>
          </Select>
        </Field>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <button className="btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn-danger" onClick={submit} disabled={busy}>{busy ? 'Processing…' : 'Process Return'}</button>
      </div>
    </Modal>
  );
}
