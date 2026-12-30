import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { get, post, fmt, fmtDate } from '../lib/api';
import { Card, PageHeader, Table, Th, Td, Input, Field, Modal, Badge, Empty, Spinner, ErrorBox } from '../components/ui';
import { Search, Banknote, History } from 'lucide-react';
import PayMethodSelect from '../components/PayMethodSelect';

export default function ManuLedger() {
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [hist, setHist] = useState<any>(null);
  const [payMfr, setPayMfr] = useState<any>(null);
  const [payForm, setPayForm] = useState<any>({ amount: '', payment_method: 'CASH', narration: '', reference_no: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const { data, isLoading } = useQuery({ queryKey: ['manu-ledger'], queryFn: () => get('/api/manu-ledger') });
  const { data: histData, isLoading: histLoading } = useQuery({
    queryKey: ['manu-ledger-hist', hist?.manufacturer_id],
    queryFn: () => get(`/api/manu-ledger/${hist.manufacturer_id}`),
    enabled: !!hist,
  });

  const rows = (data?.rows || []).filter((r: any) => !q || r.manufacturer_name.toLowerCase().includes(q.toLowerCase()));

  const savePay = async () => {
    setErr(''); setBusy(true);
    try {
      await post('/api/manu-ledger/payments', { ...payForm, manufacturer_id: payMfr.manufacturer_id, amount: Number(payForm.amount) });
      setPayMfr(null); setPayForm({ amount: '', payment_method: 'CASH', narration: '', reference_no: '' });
      qc.invalidateQueries({ queryKey: ['manu-ledger'] });
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Manufacturer Ledger" sub="Company-wise purchase dues and payment history" />
      <Card>
        <div className="flex items-center gap-2 mb-3">
          <div className="relative flex-1 max-w-xs">
            <Search size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
            <Input className="pl-8" placeholder="Search manufacturer…" value={q} onChange={e => setQ(e.target.value)} />
          </div>
        </div>
        {isLoading ? <Spinner /> : rows.length === 0 ? <Empty msg="No manufacturer ledger entries yet — confirm a purchase to populate." /> : (
          <Table head={<><Th>Manufacturer</Th><Th className="text-right">Total Purchased</Th><Th className="text-right">Total Paid</Th><Th className="text-right">Current Due</Th><Th></Th></>}
          >
            {rows.map((r: any) => (
              <tr key={r.manufacturer_id || 'none'} className="hover:bg-slate-50">
                <Td className="font-medium">{r.manufacturer_name}</Td>
                <Td className="text-right">{fmt(r.total_purchased)}</Td>
                <Td className="text-right">{fmt(r.total_paid)}</Td>
                <Td className="text-right">
                  {r.current_due > 0 ? <Badge tone="red">{fmt(r.current_due)}</Badge> : <Badge tone="green">Settled</Badge>}
                </Td>
                <Td className="text-right whitespace-nowrap">
                  <button onClick={() => setHist(r)} className="text-xs text-blue-600 hover:underline mr-3 inline-flex items-center gap-1"><History size={12} />History</button>
                  {r.current_due > 0 && <button onClick={() => { setPayMfr(r); setErr(''); }} className="text-xs text-emerald-600 hover:underline inline-flex items-center gap-1"><Banknote size={12} />Pay Due</button>}
                </Td>
              </tr>
            ))}
            <tr className="bg-slate-50 font-semibold">
              <Td>TOTAL DUE (ALL MANUFACTURERS)</Td>
              <Td className="text-right">{fmt(rows.reduce((s: number, r: any) => s + r.total_purchased, 0))}</Td>
              <Td className="text-right">{fmt(rows.reduce((s: number, r: any) => s + r.total_paid, 0))}</Td>
              <Td className="text-right text-red-600">{fmt(rows.reduce((s: number, r: any) => s + r.current_due, 0))}</Td>
              <Td></Td>
            </tr>
          </Table>
        )}
      </Card>

      <Modal open={!!hist} onClose={() => setHist(null)} title={hist ? `Ledger — ${hist.manufacturer_name}` : ''} wide>
        {histLoading ? <Spinner /> : (
          <Table head={<><Th>Date</Th><Th>Type</Th><Th>Ref</Th><Th className="text-right">Amount</Th><Th className="text-right">Paid</Th><Th className="text-right">Due</Th><Th>Narration</Th></>}
          >
            {(histData?.rows || []).map((r: any) => (
              <tr key={r.ledger_id}>
                <Td>{fmtDate(r.txn_date)}</Td>
                <Td><Badge tone={r.txn_type === 'PAYMENT' ? 'green' : 'blue'}>{r.txn_type}</Badge></Td>
                <Td>{r.pur_no || r.ref_type || '—'}</Td>
                <Td className="text-right">{fmt(r.amount)}</Td>
                <Td className="text-right">{fmt(r.paid_amount)}</Td>
                <Td className="text-right">{r.due_amount > 0 ? fmt(r.due_amount) : '—'}</Td>
                <Td className="text-xs text-slate-500">{r.narration}</Td>
              </tr>
            ))}
            {!(histData?.rows || []).length && <tr><td colSpan={7}><Empty msg="No transactions" /></td></tr>}
          </Table>
        )}
      </Modal>

      <Modal open={!!payMfr} onClose={() => setPayMfr(null)} title={payMfr ? `Pay Due — ${payMfr.manufacturer_name} (${fmt(payMfr.current_due)})` : ''}>
        <div className="space-y-3">
          {err && <ErrorBox msg={err} />}
          <Field label="Amount"><Input type="number" value={payForm.amount} onChange={e => setPayForm({ ...payForm, amount: e.target.value })} /></Field>
          <Field label="Method"><PayMethodSelect value={payForm.payment_method} onChange={(v: string) => setPayForm({ ...payForm, payment_method: v })} /></Field>
          <Field label="Reference No"><Input value={payForm.reference_no} onChange={e => setPayForm({ ...payForm, reference_no: e.target.value })} /></Field>
          <Field label="Notes"><Input value={payForm.narration} onChange={e => setPayForm({ ...payForm, narration: e.target.value })} /></Field>
          <div className="flex justify-end gap-2">
            <button onClick={() => setPayMfr(null)} className="px-3 py-1.5 text-sm border rounded">Cancel</button>
            <button onClick={savePay} disabled={busy || !payForm.amount} className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded disabled:opacity-50">{busy ? 'Saving…' : 'Record Payment'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
