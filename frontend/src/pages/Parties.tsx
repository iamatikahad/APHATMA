import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { get, post, fmt, fmtDate } from '../lib/api';
import MasterPage from '../components/MasterPage';
import { Card, Modal, Badge, Table, Th, Td, Input, Select, Field, Spinner } from '../components/ui';
import { Eye, HandCoins } from 'lucide-react';
import PayMethodSelect from '../components/PayMethodSelect';

const custCols = [
  { key: 'customer_id', pk: true },
  { key: 'customer_name', label: 'Name', required: true },
  { key: 'phone', label: 'Phone', required: true },
  { key: 'address', label: 'Address', full: true },
  { key: 'customer_code', label: 'Code', advanced: true },
  { key: 'opening_balance', label: 'Opening Bal', render: (r: any) => fmt(r.opening_balance), advanced: true },
  { key: 'status', label: 'Status', type: 'badge', options: [{ value: 'A', label: 'Active' }, { value: 'I', label: 'Inactive' }], advanced: true },
  { key: 'phone2', label: 'Phone 2', hide: true, advanced: true },
  { key: 'email', label: 'Email', hide: true, advanced: true },
  { key: 'opening_date', label: 'Opening Date', type: 'date', hide: true, advanced: true },
  { key: '_act', label: '', noForm: true, render: (r: any) => <PartyActions r={r} kind="C" setStmt={setStmtC} setPay={setPayC} /> },
];
const suppCols = [
  { key: 'supplier_id', pk: true },
  { key: 'supplier_code', label: 'Code' },
  { key: 'supplier_name', label: 'Name', required: true },
  { key: 'contact_person', label: 'Contact' },
  { key: 'phone', label: 'Phone' },
  { key: 'opening_balance', label: 'Opening Bal', render: (r: any) => fmt(r.opening_balance) },
  { key: 'status', label: 'Status', type: 'badge', options: [{ value: 'A', label: 'Active' }, { value: 'I', label: 'Inactive' }] },
  { key: 'phone2', label: 'Phone 2', hide: true },
  { key: 'email', label: 'Email', hide: true },
  { key: 'address', label: 'Address', hide: true, full: true },
  { key: 'opening_date', label: 'Opening Date', type: 'date', hide: true },
  { key: 'opening_type', label: 'Balance Type', type: 'select', options: [{ value: 'PAYABLE', label: 'Payable (we owe)' }, { value: 'RECEIVABLE', label: 'Receivable (advance)' }], hide: true },
  { key: '_act', label: '', noForm: true, render: (r: any) => <PartyActions r={r} kind="S" setStmt={setStmtS} setPay={setPayS} /> },
];

// module-level setters wired by the page components below
let setStmtC: any, setPayC: any, setStmtS: any, setPayS: any;

function PartyActions({ r, kind, setStmt, setPay }: any) {
  return (
    <div className="flex gap-1">
      <button className="btn-ghost !px-2 !py-1 text-navy-600" title="Statement" onClick={() => setStmt(r)}><Eye size={15} /></button>
      <button className="btn-ghost !px-2 !py-1 text-brand-600" title="Record payment" onClick={() => setPay({ party_type: kind, party_id: r[kind === 'C' ? 'customer_id' : 'supplier_id'], name: r[kind === 'C' ? 'customer_name' : 'supplier_name'] })}><HandCoins size={15} /></button>
    </div>
  );
}

export function Customers() {
  const [stmt, _setStmt] = useState<any>(null);
  const [pay, _setPay] = useState<any>(null);
  setStmtC = _setStmt; setPayC = _setPay;
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['cust-stmt', stmt?.customer_id], enabled: !!stmt, queryFn: () => get(`/api/customers/${stmt.customer_id}/statement`) });
  return (
    <>
      <MasterPage endpoint="/api/customers" title="Customers" sub="Profiles, dues and payment history" cols={custCols}
        initial={{ customer_name: '', phone: '', address: '', customer_code: '', phone2: '', email: '', opening_balance: '0', opening_date: '', status: 'A' }} />
      <StatementModal open={!!stmt} onClose={() => _setStmt(null)} title={stmt?.customer_name} data={data} kind="customer" />
      <PaymentModal key={`${pay?.party_type}-${pay?.party_id}`} open={!!pay} onClose={() => _setPay(null)} party={pay} onDone={() => { _setPay(null); qc.invalidateQueries(); }} />
    </>
  );
}

export function Suppliers() {
  const [stmt, _setStmt] = useState<any>(null);
  const [pay, _setPay] = useState<any>(null);
  setStmtS = _setStmt; setPayS = _setPay;
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['supp-stmt', stmt?.supplier_id], enabled: !!stmt, queryFn: () => get(`/api/suppliers/${stmt.supplier_id}/statement`) });
  return (
    <>
      <MasterPage endpoint="/api/suppliers" title="Suppliers" sub="Vendor profiles, payables and payment history" cols={suppCols}
        initial={Object.fromEntries(suppCols.filter(c => !c.pk && c.key !== '_act').map(c => [c.key, '']))} />
      <StatementModal open={!!stmt} onClose={() => _setStmt(null)} title={stmt?.supplier_name} data={data} kind="supplier" />
      <PaymentModal key={`${pay?.party_type}-${pay?.party_id}`} open={!!pay} onClose={() => _setPay(null)} party={pay} onDone={() => { _setPay(null); qc.invalidateQueries(); }} />
    </>
  );
}

function StatementModal({ open, onClose, title, data, kind }: any) {
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title={`Statement — ${title}`} wide>
      {!data ? <Spinner /> : kind === 'customer' ? (
        <div className="space-y-4">
          <Card className="p-3"><h4 className="mb-2 text-sm font-bold">Sales</h4>
            <Table head={<><Th>Invoice</Th><Th>Date</Th><Th className="text-right">Net</Th><Th className="text-right">Paid</Th><Th className="text-right">Due</Th><Th>Status</Th></>}>
              {(data.sales || []).map((s: any) => <tr key={s.inv_no}><Td>{s.inv_no}</Td><Td>{fmtDate(s.sale_date)}</Td><Td className="text-right">{fmt(s.net_amount)}</Td><Td className="text-right">{fmt(s.paid_amount)}</Td><Td className="text-right">{fmt(s.due_amount)}</Td><Td><Badge tone={s.status === 'CONFIRMED' ? 'green' : 'slate'}>{s.status}</Badge></Td></tr>)}
              {!(data.sales || []).length && <tr><td colSpan={6}><div className="py-4 text-center text-sm text-slate-400">No sales</div></td></tr>}
            </Table></Card>
          <Card className="p-3"><h4 className="mb-2 text-sm font-bold">Returns</h4>
            <Table head={<><Th>Return #</Th><Th>Date</Th><Th className="text-right">Amount</Th><Th className="text-right">Refund</Th><Th>Status</Th></>}>
              {(data.returns || []).map((r: any) => <tr key={r.sret_no}><Td>{r.sret_no}</Td><Td>{fmtDate(r.return_date)}</Td><Td className="text-right">{fmt(r.total_amount)}</Td><Td className="text-right">{fmt(r.refund_amount)}</Td><Td><Badge tone="amber">{r.status}</Badge></Td></tr>)}
              {!(data.returns || []).length && <tr><td colSpan={5}><div className="py-4 text-center text-sm text-slate-400">No returns</div></td></tr>}
            </Table></Card>
          <Card className="p-3"><h4 className="mb-2 text-sm font-bold">Payments Received</h4>
            <Table head={<><Th>Date</Th><Th>Method</Th><Th>Reference</Th><Th>Narration</Th><Th className="text-right">Amount</Th></>}>
              {(data.payments || []).map((p: any, i: number) => <tr key={i}><Td>{fmtDate(p.pay_date)}</Td><Td>{p.payment_method}</Td><Td>{p.reference_no}</Td><Td className="max-w-40 truncate">{p.narration}</Td><Td className="text-right font-medium">{fmt(p.amount)}</Td></tr>)}
              {!(data.payments || []).length && <tr><td colSpan={5}><div className="py-4 text-center text-sm text-slate-400">No payments</div></td></tr>}
            </Table></Card>
        </div>
      ) : (
        <div className="space-y-4">
          <Card className="p-3"><h4 className="mb-2 text-sm font-bold">Purchases</h4>
            <Table head={<><Th>PO</Th><Th>Date</Th><Th className="text-right">Net</Th><Th className="text-right">Paid</Th><Th className="text-right">Due</Th><Th>Status</Th></>}>
              {(data.purchases || []).map((p: any) => <tr key={p.pur_no}><Td>{p.pur_no}</Td><Td>{fmtDate(p.pur_date)}</Td><Td className="text-right">{fmt(p.net_amount)}</Td><Td className="text-right">{fmt(p.paid_amount)}</Td><Td className="text-right">{fmt(p.due_amount)}</Td><Td><Badge tone={p.status === 'CONFIRMED' ? 'green' : 'slate'}>{p.status}</Badge></Td></tr>)}
              {!(data.purchases || []).length && <tr><td colSpan={6}><div className="py-4 text-center text-sm text-slate-400">No purchases</div></td></tr>}
            </Table></Card>
          <Card className="p-3"><h4 className="mb-2 text-sm font-bold">Payments Made</h4>
            <Table head={<><Th>Date</Th><Th>Method</Th><Th>Reference</Th><Th>Narration</Th><Th className="text-right">Amount</Th></>}>
              {(data.payments || []).map((p: any, i: number) => <tr key={i}><Td>{fmtDate(p.pay_date)}</Td><Td>{p.payment_method}</Td><Td>{p.reference_no}</Td><Td className="max-w-40 truncate">{p.narration}</Td><Td className="text-right font-medium">{fmt(p.amount)}</Td></tr>)}
              {!(data.payments || []).length && <tr><td colSpan={5}><div className="py-4 text-center text-sm text-slate-400">No payments</div></td></tr>}
            </Table></Card>
        </div>
      )}
    </Modal>
  );
}

function PaymentModal({ open, onClose, party, onDone }: any) {
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('CASH');
  const [ref, setRef] = useState('');
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (!open) return null;
  const submit = async () => {
    setErr(''); setBusy(true);
    if (!(Number(amount) > 0)) { setErr('Enter a positive amount'); setBusy(false); return; }
    try {
      await post('/api/payments', { party_type: party.party_type, party_id: party.party_id, amount: Number(amount), payment_method: method, reference_no: ref, narration: note });
      onDone();
    } catch (e: any) { setErr(e.message); }
    finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title={`Record Payment — ${party?.name}`}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Amount *"><Input type="number" step="any" value={amount} onChange={e => setAmount(e.target.value)} /></Field>
        <Field label="Method">
          <PayMethodSelect value={method} onChange={setMethod} />
        </Field>
        <Field label="Reference"><Input value={ref} onChange={e => setRef(e.target.value)} /></Field>
        <Field label="Note"><Input value={note} onChange={e => setNote(e.target.value)} /></Field>
      </div>
      {err && <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}
      <div className="mt-4 flex justify-end gap-2">
        <button className="btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn-emerald" onClick={submit} disabled={busy || !amount}>{busy ? 'Saving…' : 'Record Payment'}</button>
      </div>
    </Modal>
  );
}
