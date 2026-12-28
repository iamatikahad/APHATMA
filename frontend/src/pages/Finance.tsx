import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { get, post, fmt, fmtDate } from '../lib/api';
import { Card, PageHeader, Table, Th, Td, Input, Select, Badge, Empty, Spinner, Tabs, Modal, Field } from '../components/ui';

export default function Finance() {
  const [tab, setTab] = useState('journal');
  return (
    <div>
      <PageHeader title="Finance & Accounting" sub="Double-entry books — every transaction posts balanced journals" />
      <Tabs active={tab} onChange={setTab} tabs={[
        { id: 'journal', label: 'Journal Entries' }, { id: 'tb', label: 'Trial Balance' },
        { id: 'gl', label: 'General Ledger' }, { id: 'pl', label: 'Profit & Loss' },
        { id: 'bs', label: 'Balance Sheet' }, { id: 'cf', label: 'Cash Flow' },
        { id: 'cash', label: 'Cash Book' }, { id: 'bank', label: 'Bank Book' },
        { id: 'fy', label: 'Financial Year' }, { id: 'pay', label: 'Payroll' },
        { id: 'cap', label: 'Capital & Drawings' }, { id: 'rec', label: 'Reconciliation' },
      ]} />
      {tab === 'journal' && <JournalTab />}
      {tab === 'tb' && <TrialBalance />}
      {tab === 'gl' && <GLTab />}
      {tab === 'pl' && <PLTab />}
      {tab === 'bs' && <BSTab />}
      {tab === 'cf' && <CashFlowTab />}
      {tab === 'cash' && <BookTab kind="cash" />}
      {tab === 'bank' && <BookTab kind="bank" />}
      {tab === 'fy' && <FYTab />}
      {tab === 'pay' && <PayrollTab />}
      {tab === 'cap' && <CapitalTab />}
      {tab === 'rec' && <ReconcileTab />}
    </div>
  );
}

function JournalTab() {
  const qc = useQueryClient();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [view, setView] = useState<any>(null);
  const [showNew, setShowNew] = useState(false);
  const { data, isLoading } = useQuery({ queryKey: ['journal', from, to], queryFn: () => get(`/api/journal?limit=200${from ? `&from=${from}` : ''}${to ? `&to=${to}` : ''}`) });
  const { data: detail } = useQuery({ queryKey: ['je', view?.je_id], enabled: !!view, queryFn: () => get(`/api/journal/${view.je_id}`) });
  return (
    <Card>
      <div className="flex gap-3 border-b border-slate-100 p-3">
        <Input type="date" value={from} onChange={e => setFrom(e.target.value)} className="!w-40" />
        <Input type="date" value={to} onChange={e => setTo(e.target.value)} className="!w-40" />
        <div className="ml-auto"><button className="btn-primary !py-1.5" onClick={() => setShowNew(true)}>+ New Journal</button></div>
      </div>
      <NewJournalModal open={showNew} onClose={() => setShowNew(false)} onDone={() => { setShowNew(false); qc.invalidateQueries({ queryKey: ['journal'] }); }} />
      {isLoading ? <Spinner /> : (
        <Table head={<><Th>JE #</Th><Th>Date</Th><Th>Narration</Th><Th>Ref</Th><Th>By</Th><Th>Status</Th><Th className="w-20"></Th></>}>
          {(data?.rows || []).map((j: any) => (
            <tr key={j.je_id} className="hover:bg-slate-50">
              <Td className="font-medium text-navy-800">{j.je_no}</Td>
              <Td>{fmtDate(j.je_date)}</Td>
              <Td className="max-w-64 truncate">{j.narration}</Td>
              <Td className="text-xs text-slate-500">{j.ref_type} {j.ref_no}</Td>
              <Td>{j.created_by}</Td>
              <Td><Badge tone={j.status === 'POSTED' ? 'green' : 'amber'}>{j.status}</Badge></Td>
              <Td><button className="btn-ghost !px-2 !py-1 text-navy-600" onClick={() => setView(j)}>View</button></Td>
            </tr>
          ))}
          {!(data?.rows || []).length && <tr><td colSpan={7}><Empty /></td></tr>}
        </Table>
      )}
      {view && detail && (
        <div className="border-t border-slate-200 p-4">
          <div className="mb-2 text-sm font-bold">{detail.header.je_no} — {detail.header.narration}</div>
          <Table head={<><Th>Account</Th><Th className="text-right">Debit</Th><Th className="text-right">Credit</Th></>}>
            {(detail.lines || []).map((l: any, i: number) => (
              <tr key={i}><Td>{l.account_code} {l.account_name}</Td><Td className="text-right">{Number(l.dr_amount) ? fmt(l.dr_amount) : ''}</Td><Td className="text-right">{Number(l.cr_amount) ? fmt(l.cr_amount) : ''}</Td></tr>
            ))}
          </Table>
          <div className="flex gap-2">
            {detail.header.status === 'POSTED' && (
              <button className="btn-danger !py-1 !text-xs" onClick={async () => {
                if (!confirm(`Reverse journal ${detail.header.je_no}? A reversing entry will be posted.`)) return;
                try { await post(`/api/journal/${detail.header.je_id}/reverse`, {}); setView(null); qc.invalidateQueries({ queryKey: ['journal'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }); }
                catch (e: any) { alert(e.message); }
              }}>Reverse Entry</button>
            )}
            <button className="btn-outline mt-0 !py-1 !text-xs" onClick={() => setView(null)}>Close</button>
          </div>
        </div>
      )}
    </Card>
  );
}

function TrialBalance() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const { data, isLoading } = useQuery({ queryKey: ['tb', from, to], queryFn: () => get(`/api/finance/trial-balance${from ? `?from=${from}${to ? `&to=${to}` : ''}` : ''}`) });
  const rows = data?.rows || [];
  const tdr = rows.reduce((s: number, r: any) => s + Number(r.dr || 0), 0);
  const tcr = rows.reduce((s: number, r: any) => s + Number(r.cr || 0), 0);
  return (
    <Card>
      <div className="flex gap-3 border-b border-slate-100 p-3">
        <Input type="date" value={from} onChange={e => setFrom(e.target.value)} className="!w-40" />
        <Input type="date" value={to} onChange={e => setTo(e.target.value)} className="!w-40" />
      </div>
      {isLoading ? <Spinner /> : (
        <>
          <Table head={<><Th>Code</Th><Th>Account</Th><Th>Type</Th><Th className="text-right">Debit</Th><Th className="text-right">Credit</Th><Th className="text-right">Balance (Dr+ / Cr-)</Th></>}>
            {rows.map((r: any) => (
              <tr key={r.account_code} className="hover:bg-slate-50">
                <Td className="font-mono text-xs">{r.account_code}</Td>
                <Td className="font-medium">{r.account_name}</Td>
                <Td><Badge tone="slate">{r.account_type}</Badge></Td>
                <Td className="text-right">{Number(r.dr) ? fmt(r.dr) : '-'}</Td>
                <Td className="text-right">{Number(r.cr) ? fmt(r.cr) : '-'}</Td>
                <Td className={`text-right font-semibold ${r.balance < 0 ? 'text-red-600' : ''}`}>{fmt(r.balance)}</Td>
              </tr>
            ))}
          </Table>
          <div className="flex justify-end gap-8 border-t-2 border-slate-200 px-4 py-3 text-sm font-bold">
            <span>Total Dr: {fmt(tdr)}</span><span>Total Cr: {fmt(tcr)}</span>
            <span className={Math.abs(tdr - tcr) < 0.01 ? 'text-brand-600' : 'text-red-600'}>{Math.abs(tdr - tcr) < 0.01 ? '✓ Balanced' : `Diff: ${fmt(tdr - tcr)}`}</span>
          </div>
        </>
      )}
    </Card>
  );
}

function GLTab() {
  const accounts = useQuery({ queryKey: ['accounts'], queryFn: () => get('/api/accounts?limit=500') });
  const [acc, setAcc] = useState('');
  const { data, isLoading } = useQuery({ queryKey: ['gl', acc], enabled: !!acc, queryFn: () => get(`/api/finance/gl?account_id=${acc}`) });
  return (
    <Card>
      <div className="border-b border-slate-100 p-3">
        <Select value={acc} onChange={e => setAcc(e.target.value)} className="!w-96">
          <option value="">Select account…</option>
          {(accounts.data?.rows || []).filter((a: any) => a.is_group !== 'Y').map((a: any) => <option key={a.account_id} value={a.account_id}>{a.account_code} — {a.account_name}</option>)}
        </Select>
      </div>
      {!acc ? <Empty msg="Select an account to view its ledger" /> : isLoading ? <Spinner /> : (
        <Table head={<><Th>JE #</Th><Th>Date</Th><Th className="text-right">Debit</Th><Th className="text-right">Credit</Th><Th>Narration</Th></>}>
          {(data?.rows || []).map((r: any, i: number) => (
            <tr key={i}><Td>{r.je_no}</Td><Td>{fmtDate(r.je_date)}</Td><Td className="text-right">{Number(r.dr_amount) ? fmt(r.dr_amount) : ''}</Td><Td className="text-right">{Number(r.cr_amount) ? fmt(r.cr_amount) : ''}</Td><Td className="max-w-64 truncate">{r.narration}</Td></tr>
          ))}
          {!(data?.rows || []).length && <tr><td colSpan={5}><Empty msg="No entries" /></td></tr>}
        </Table>
      )}
    </Card>
  );
}

function PLTab() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const qs = `${from ? `&from=${from}` : ''}${to ? `&to=${to}` : ''}`;
  const { data, isLoading } = useQuery({ queryKey: ['pl', from, to], queryFn: () => get(`/api/finance/profit-loss?${qs.slice(1)}`) });
  const rows = data?.rows || [];
  const income = rows.filter((r: any) => r.account_type === 'INCOME');
  const expense = rows.filter((r: any) => r.account_type === 'EXPENSE');
  const ti = income.reduce((s: number, r: any) => s + Number(r.net || 0), 0);
  const te = expense.reduce((s: number, r: any) => s + Number(r.dr || 0) - Number(r.cr || 0), 0);
  const render = (list: any[], sign: number) => list.map((r: any) => {
    const net = sign > 0 ? Number(r.net || 0) : Number(r.dr || 0) - Number(r.cr || 0);
    return <tr key={r.account_code} className="hover:bg-slate-50"><Td className="font-mono text-xs">{r.account_code}</Td><Td>{r.account_name}</Td><Td className="text-right">{fmt(net)}</Td></tr>;
  });
  return (
    <Card>
      <div className="flex gap-3 border-b border-slate-100 p-3">
        <Input type="date" value={from} onChange={e => setFrom(e.target.value)} className="!w-40" />
        <Input type="date" value={to} onChange={e => setTo(e.target.value)} className="!w-40" />
      </div>
      {isLoading ? <Spinner /> : (
        <div className="grid gap-0 md:grid-cols-2">
          <div className="p-4">
            <h3 className="mb-2 font-bold text-brand-700">Income</h3>
            <Table head={<><Th>Account</Th><Th className="text-right">Amount</Th></>}>
              {render(income, 1)}
              <tr className="bg-brand-50 font-bold"><td colSpan={2} className="px-3 py-2 text-right">Total Income: {fmt(ti)}</td></tr>
            </Table>
          </div>
          <div className="border-t border-slate-100 p-4 md:border-l md:border-t-0">
            <h3 className="mb-2 font-bold text-red-600">Expenses</h3>
            <Table head={<><Th>Account</Th><Th className="text-right">Amount</Th></>}>
              {render(expense, -1)}
              <tr className="bg-red-50 font-bold"><td colSpan={2} className="px-3 py-2 text-right">Total Expenses: {fmt(te)}</td></tr>
            </Table>
          </div>
        </div>
      )}
      <div className="border-t-2 border-slate-200 px-4 py-3 text-center text-lg font-bold text-navy-900">
        Net Profit: <span className={ti - te >= 0 ? 'text-brand-600' : 'text-red-600'}>{fmt(ti - te)}</span>
      </div>
    </Card>
  );
}

function BSTab() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const qs = `${from ? `&from=${from}` : ''}${to ? `&to=${to}` : ''}`;
  const { data, isLoading } = useQuery({ queryKey: ['bs', from, to], queryFn: () => get(`/api/finance/balance-sheet?${qs.slice(1)}`) });
  const rows = data?.rows || [];
  const group = (t: string) => rows.filter((r: any) => r.account_type === t);
  const sum = (list: any[]) => list.reduce((s: number, r: any) => s + Math.abs(Number(r.balance || 0)), 0);
  const Section = ({ title, type, tone }: any) => (
    <div className="p-4">
      <h3 className={`mb-2 font-bold ${tone}`}>{title} — {fmt(sum(group(type)))}</h3>
      <Table head={<><Th>Account</Th><Th className="text-right">Balance</Th></>}>
        {group(type).map((r: any) => <tr key={r.account_code}><Td className="font-mono text-xs">{r.account_code}</Td><Td>{r.account_name}</Td><Td className="text-right">{fmt(r.balance)}</Td></tr>)}
        {!group(type).length && <tr><td colSpan={3}><Empty msg="—" /></td></tr>}
      </Table>
    </div>
  );
  return (
    <Card>
      <div className="flex gap-3 border-b border-slate-100 p-3">
        <Input type="date" value={from} onChange={e => setFrom(e.target.value)} className="!w-40" />
        <Input type="date" value={to} onChange={e => setTo(e.target.value)} className="!w-40" />
      </div>
      {isLoading ? <Spinner /> : (
        <div className="grid gap-0 md:grid-cols-2">
          <div className="border-b border-slate-100 md:border-b-0 md:border-r"><Section title="Assets" type="ASSET" tone="text-navy-700" /></div>
          <div>
            <Section title="Liabilities" type="LIABILITY" tone="text-red-600" />
            <div className="border-t border-slate-100"><Section title="Equity" type="EQUITY" tone="text-brand-700" /></div>
          </div>
        </div>
      )}
    </Card>
  );
}

function BookTab({ kind }: { kind: 'cash' | 'bank' }) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const ep = kind === 'cash' ? '/api/finance/cash-book' : '/api/finance/bank-book';
  const qs = `${from ? `&from=${from}` : ''}${to ? `&to=${to}` : ''}`;
  const { data, isLoading } = useQuery({ queryKey: [kind + '-book', from, to], queryFn: () => get(`${ep}?${qs.slice(1)}`) });
  const rows = data?.rows || [];
  return (
    <Card>
      <div className="flex gap-3 border-b border-slate-100 p-3">
        <Input type="date" value={from} onChange={e => setFrom(e.target.value)} className="!w-40" />
        <span className="self-center text-xs text-slate-400">to</span>
        <Input type="date" value={to} onChange={e => setTo(e.target.value)} className="!w-40" />
      </div>
      {isLoading ? <Spinner /> : (
        <>
        <Table head={<><Th>Date</Th><Th>JE #</Th><Th>Account</Th><Th className="text-right">Debit</Th><Th className="text-right">Credit</Th><Th>Narration</Th></>}>
          {rows.map((r: any, i: number) => (
            <tr key={i} className="hover:bg-slate-50"><Td>{fmtDate(r.je_date)}</Td><Td>{r.je_no}</Td><Td>{r.account_name}</Td><Td className="text-right">{Number(r.dr_amount) ? fmt(r.dr_amount) : ''}</Td><Td className="text-right">{Number(r.cr_amount) ? fmt(r.cr_amount) : ''}</Td><Td className="max-w-56 truncate">{r.narration}</Td></tr>
          ))}
          {!rows.length && <tr><td colSpan={6}><Empty /></td></tr>}
        </Table>
        <div className="flex flex-wrap justify-end gap-8 border-t-2 border-slate-200 px-4 py-3 text-sm font-bold">
          <span>Opening Balance: {fmt(data?.opening || 0)}</span>
          <span>Period Net: {fmt(data?.net || 0)}</span>
          <span>Closing Balance: {fmt(data?.closing || 0)}</span>
        </div>
        </>
      )}
    </Card>
  );
}

/* ---------------- Cash Flow ---------------- */
function CashFlowTab() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const qs = `${from ? `&from=${from}` : ''}${to ? `&to=${to}` : ''}`;
  const { data, isLoading } = useQuery({ queryKey: ['cashflow', from, to], queryFn: () => get(`/api/finance/cash-flow?${qs.slice(1)}`) });
  const Section = ({ title, rows, tone }: any) => (
    <div className="p-4">
      <h3 className={`mb-2 font-bold ${tone}`}>{title}</h3>
      <Table head={<><Th>Type</Th><Th className="text-right">Amount</Th></>}>
        {(rows || []).map((r: any, i: number) => (
          <tr key={i}><Td>{r.label || r.type}</Td>
            <Td className={`text-right font-medium ${r.amount < 0 ? 'text-red-600' : 'text-brand-700'}`}>{fmt(r.amount)}</Td></tr>
        ))}
        {!(rows || []).length && <tr><td colSpan={2}><Empty msg="—" /></td></tr>}
        {!!(rows || []).length && (
          <tr className="bg-slate-50 font-bold"><td className="px-3 py-2">Total</td>
            <Td className="text-right">{fmt(rows.reduce((s: number, r: any) => s + Number(r.amount), 0))}</Td></tr>
        )}
      </Table>
    </div>
  );
  return (
    <Card>
      <div className="flex gap-3 border-b border-slate-100 p-3">
        <Input type="date" value={from} onChange={e => setFrom(e.target.value)} className="!w-40" />
        <span className="self-center text-xs text-slate-400">to</span>
        <Input type="date" value={to} onChange={e => setTo(e.target.value)} className="!w-40" />
      </div>
      {isLoading || !data ? <Spinner /> : (
        <>
          <div className="grid gap-4 border-b border-slate-100 p-4 sm:grid-cols-3">
            <div className="rounded-md bg-slate-50 p-3"><div className="text-xs text-slate-500">Opening Cash & Bank</div><div className="text-lg font-bold text-navy-800">{fmt(data.opening.total)}</div></div>
            <div className="rounded-md bg-slate-50 p-3"><div className="text-xs text-slate-500">Net Change</div><div className={`text-lg font-bold ${data.net_change < 0 ? 'text-red-600' : 'text-brand-700'}`}>{fmt(data.net_change)}</div></div>
            <div className="rounded-md bg-slate-50 p-3"><div className="text-xs text-slate-500">Closing Cash & Bank</div><div className="text-lg font-bold text-navy-800">{fmt(data.closing.total)}</div></div>
          </div>
          <div className="grid gap-0 md:grid-cols-2">
            <div className="border-b border-slate-100 md:border-b-0 md:border-r"><Section title="Operating Activities" rows={data.operating} tone="text-brand-700" /></div>
            <div>
              <Section title="Financing Activities" rows={data.financing} tone="text-navy-700" />
              <div className="border-t border-slate-100"><Section title="Other / Non-cash" rows={data.other} tone="text-slate-600" /></div>
            </div>
          </div>
          <div className="border-t border-slate-100 px-4 py-2 text-xs text-slate-400">{data.note}</div>
        </>
      )}
    </Card>
  );
}

/* ---------------- Financial Year ---------------- */
function FYTab() {
  const qc = useQueryClient();
  const [sel, setSel] = useState<any>(null);
  const [showNew, setShowNew] = useState(false);
  const { data, isLoading } = useQuery({ queryKey: ['fys'], queryFn: () => get('/api/finance/fiscal-years') });
  const { data: sum, isLoading: sumLoading } = useQuery({
    queryKey: ['fysum', sel?.fy_id], enabled: !!sel, queryFn: () => get(`/api/finance/fiscal-years/${sel.fy_id}/summary`)
  });
  const closeFy = async (fy: any) => {
    if (!confirm(`Close financial year ${fy.fy_code}? This posts year-end closing entries and cannot be undone.`)) return;
    try { await post(`/api/finance/fiscal-years/${fy.fy_id}/close`, { user: 'admin' }); qc.invalidateQueries({ queryKey: ['fys'] }); setSel(null); }
    catch (e: any) { alert(e.message); }
  };
  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <Card className="lg:col-span-2">
        <div className="flex items-center justify-between border-b border-slate-100 p-3">
          <h3 className="font-bold text-navy-900">Financial Years</h3>
          <button className="btn-outline !py-1 !text-xs" onClick={() => setShowNew(true)}>+ New FY</button>
        </div>
        {isLoading ? <Spinner /> : (
          <Table head={<><Th>FY</Th><Th>Period</Th><Th>Status</Th><Th></Th></>}>
            {(data?.rows || []).map((r: any) => (
              <tr key={r.fy_id} className={`hover:bg-slate-50 ${sel?.fy_id === r.fy_id ? 'bg-brand-50' : ''}`}>
                <Td className="font-bold text-navy-800">{r.fy_code}</Td>
                <Td className="text-xs">{r.start_date} → {r.end_date}</Td>
                <Td><Badge tone={r.status === 'OPEN' ? 'green' : 'slate'}>{r.status}</Badge></Td>
                <Td><button className="btn-ghost !px-2 !py-1 text-xs text-navy-600" onClick={() => setSel(r)}>Summary</button></Td>
              </tr>
            ))}
            {!(data?.rows || []).length && <tr><td colSpan={4}><Empty msg="No financial years" /></td></tr>}
          </Table>
        )}
      </Card>
      <Card className="lg:col-span-3">
        {!sel ? <Empty msg="Select a financial year to view its annual summary" /> : sumLoading || !sum ? <Spinner /> : (
          <div className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-bold text-navy-900">Annual Summary — {sum.fy.fy_code} <Badge tone={sum.fy.status === 'OPEN' ? 'green' : 'slate'}>{sum.fy.status}</Badge></h3>
              {sum.fy.status === 'OPEN' && (
                <button className="btn-danger !py-1 !text-xs" onClick={() => closeFy(sum.fy)}>Close Year</button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ['Net Sales', sum.sales.net, fmt(sum.sales.net)],
                ['Purchases', sum.purchases.net, fmt(sum.purchases.net)],
                ['Gross-ish P&L', sum.income_total - sum.expense_total, fmt(sum.income_total - sum.expense_total)],
                ['Net Profit', sum.net_profit, fmt(sum.net_profit)],
                ['Closing Inventory', sum.closing_inventory.value, fmt(sum.closing_inventory.value)],
                ['Customer Outstanding', sum.customer_outstanding, fmt(sum.customer_outstanding)],
                ['Supplier Outstanding', sum.supplier_outstanding, fmt(sum.supplier_outstanding)],
                ['Cash / Bank', sum.cash_bank.cash + sum.cash_bank.bank, fmt(sum.cash_bank.cash + sum.cash_bank.bank)],
              ].map(([l, v, d]: any) => (
                <div key={l} className="rounded-md border border-slate-100 p-3">
                  <div className="text-[11px] uppercase tracking-wide text-slate-400">{l}</div>
                  <div className={`text-sm font-bold ${Number(v) < 0 ? 'text-red-600' : 'text-navy-800'}`}>{d}</div>
                </div>
              ))}
            </div>
            <h4 className="mb-1 mt-4 text-sm font-bold text-navy-800">P&L Detail</h4>
            <Table head={<><Th>Account</Th><Th>Type</Th><Th className="text-right">Net</Th></>}>
              {sum.pnl_lines.map((r: any, i: number) => (
                <tr key={i}><Td>{r.account_name}</Td><Td><Badge tone={r.account_type === 'INCOME' ? 'green' : 'slate'}>{r.account_type}</Badge></Td>
                  <Td className={`text-right ${r.account_type === 'EXPENSE' ? 'text-red-600' : 'text-brand-700'}`}>{fmt(r.amt)}</Td></tr>
              ))}
            </Table>
            <p className="mt-2 text-xs text-slate-400">Closing this year posts a year-end journal moving all income & expense balances to Retained Earnings and opens the next financial year automatically.</p>
          </div>
        )}
      </Card>
      <NewFYModal open={showNew} onClose={() => setShowNew(false)} onDone={() => { setShowNew(false); qc.invalidateQueries({ queryKey: ['fys'] }); }} />
    </div>
  );
}

function NewFYModal({ open, onClose, onDone }: any) {
  const [f, setF] = useState({ fy_code: '', start_date: '', end_date: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setErr(''); setBusy(true);
    try { await post('/api/finance/fiscal-years', f); onDone(); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title="New Financial Year">
      <div className="space-y-3">
        <Field label="FY Code (e.g. 2027-28)"><Input value={f.fy_code} onChange={e => setF({ ...f, fy_code: e.target.value })} placeholder="2027-28" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Start Date"><Input type="date" value={f.start_date} onChange={e => setF({ ...f, start_date: e.target.value })} /></Field>
          <Field label="End Date"><Input type="date" value={f.end_date} onChange={e => setF({ ...f, end_date: e.target.value })} /></Field>
        </div>
        {err && <div className="text-sm text-red-600">{err}</div>}
        <div className="flex justify-end gap-2 pt-2">
          <button className="btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={busy || !f.fy_code || !f.start_date || !f.end_date} onClick={save}>{busy ? 'Saving…' : 'Create'}</button>
        </div>
      </div>
    </Modal>
  );
}

/* ---------------- Payroll ---------------- */
function PayrollTab() {
  const qc = useQueryClient();
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [showEmp, setShowEmp] = useState(false);
  const [showSal, setShowSal] = useState<any>(null);
  const emps = useQuery({ queryKey: ['employees'], queryFn: () => get('/api/hr/employees?limit=500') });
  const sal = useQuery({ queryKey: ['salary', month], queryFn: () => get(`/api/hr/salary?month=${month}`) });
  const methods = useQuery({ queryKey: ['paymethods'], queryFn: () => get('/api/payment-methods?limit=100') });
  const act = async (fn: () => Promise<any>) => { try { await fn(); qc.invalidateQueries(); } catch (e: any) { alert(e.message); } };
  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center justify-between border-b border-slate-100 p-3">
          <h3 className="font-bold text-navy-900">Employees</h3>
          <button className="btn-outline !py-1 !text-xs" onClick={() => setShowEmp(true)}>+ Add Employee</button>
        </div>
        <Table head={<><Th>Code</Th><Th>Name</Th><Th>Designation</Th><Th>Phone</Th><Th className="text-right">Basic Salary</Th><Th>Status</Th><Th></Th></>}>
          {(emps.data?.rows || []).map((e: any) => (
            <tr key={e.emp_id} className="hover:bg-slate-50">
              <Td className="font-mono text-xs">{e.emp_code}</Td><Td className="font-medium">{e.emp_name}</Td>
              <Td>{e.designation || '-'}</Td><Td>{e.phone || '-'}</Td>
              <Td className="text-right">{fmt(e.basic_salary)}</Td>
              <Td><Badge tone={e.status === 'A' ? 'green' : 'slate'}>{e.status === 'A' ? 'Active' : 'Inactive'}</Badge></Td>
              <Td><button className="btn-ghost !px-2 !py-1 text-xs text-navy-600" onClick={() => setShowSal(e)}>Pay Salary</button></Td>
            </tr>
          ))}
          {!(emps.data?.rows || []).length && <tr><td colSpan={7}><Empty msg="No employees — add one to run payroll" /></td></tr>}
        </Table>
      </Card>
      <Card>
        <div className="flex items-center gap-3 border-b border-slate-100 p-3">
          <h3 className="font-bold text-navy-900">Salary Register</h3>
          <Input type="month" value={month} onChange={e => setMonth(e.target.value)} className="!w-40" />
        </div>
        <Table head={<><Th>Month</Th><Th>Employee</Th><Th className="text-right">Gross</Th><Th className="text-right">Deduction</Th><Th className="text-right">Net</Th><Th>Method</Th><Th>Status</Th><Th></Th></>}>
          {(sal.data?.rows || []).map((s: any) => (
            <tr key={s.sal_id} className="hover:bg-slate-50">
              <Td>{s.salary_month}</Td><Td>{s.emp_name}</Td>
              <Td className="text-right">{fmt(s.gross_amount)}</Td><Td className="text-right">{fmt(s.deduction)}</Td>
              <Td className="text-right font-semibold">{fmt(s.net_amount)}</Td>
              <Td>{s.payment_method || '-'}</Td>
              <Td><Badge tone={s.status === 'PAID' ? 'green' : s.status === 'ACCRUED' ? 'amber' : 'slate'}>{s.status}</Badge></Td>
              <Td className="space-x-1">
                {s.status === 'ACCRUED' && (
                  <button className="btn-ghost !px-2 !py-1 text-xs text-brand-700"
                    onClick={() => act(() => post(`/api/hr/salary/${s.sal_id}/pay`, { payment_method: 'CASH' }))}>Pay</button>
                )}
                {s.status === 'ACCRUED' && (
                  <button className="btn-ghost !px-2 !py-1 text-xs text-red-600"
                    onClick={() => act(() => post(`/api/hr/salary/${s.sal_id}/cancel`))}>Cancel</button>
                )}
              </Td>
            </tr>
          ))}
          {!(sal.data?.rows || []).length && <tr><td colSpan={8}><Empty msg="No salary records for this month" /></td></tr>}
        </Table>
      </Card>
      <EmployeeModal open={showEmp} onClose={() => setShowEmp(false)} onDone={() => { setShowEmp(false); qc.invalidateQueries({ queryKey: ['employees'] }); }} />
      <SalaryModal open={!!showSal} emp={showSal} month={month} methods={methods.data?.rows || []}
        onClose={() => setShowSal(null)} onDone={() => { setShowSal(null); qc.invalidateQueries({ queryKey: ['salary'] }); }} />
    </div>
  );
}

function EmployeeModal({ open, onClose, onDone }: any) {
  const [f, setF] = useState({ emp_name: '', designation: '', phone: '', basic_salary: '' });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const save = async () => {
    setErr(''); setBusy(true);
    try { await post('/api/hr/employees', { ...f, basic_salary: Number(f.basic_salary) || 0 }); onDone(); setF({ emp_name: '', designation: '', phone: '', basic_salary: '' }); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title="Add Employee">
      <div className="space-y-3">
        <Field label="Full Name *"><Input value={f.emp_name} onChange={e => setF({ ...f, emp_name: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Designation"><Input value={f.designation} onChange={e => setF({ ...f, designation: e.target.value })} /></Field>
          <Field label="Phone"><Input value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} /></Field>
        </div>
        <Field label="Basic Monthly Salary"><Input type="number" min="0" value={f.basic_salary} onChange={e => setF({ ...f, basic_salary: e.target.value })} /></Field>
        {err && <div className="text-sm text-red-600">{err}</div>}
        <div className="flex justify-end gap-2 pt-2">
          <button className="btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={busy || !f.emp_name} onClick={save}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </div>
    </Modal>
  );
}

function SalaryModal({ open, emp, month, methods, onClose, onDone }: any) {
  const [f, setF] = useState({ gross_amount: '', deduction: '0', payment_method: 'CASH', pay_now: true });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const save = async () => {
    setErr(''); setBusy(true);
    try {
      await post('/api/hr/salary', { emp_id: emp.emp_id, salary_month: month, gross_amount: Number(f.gross_amount),
        deduction: Number(f.deduction) || 0, pay_now: f.pay_now, payment_method: f.payment_method });
      onDone();
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title={`Salary — ${emp?.emp_name} (${month})`}>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Gross Salary *"><Input type="number" min="1" value={f.gross_amount} onChange={e => setF({ ...f, gross_amount: e.target.value })} /></Field>
          <Field label="Deduction"><Input type="number" min="0" value={f.deduction} onChange={e => setF({ ...f, deduction: e.target.value })} /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Pay Via">
            <Select value={f.payment_method} onChange={e => setF({ ...f, payment_method: e.target.value })}>
              {(methods || []).map((m: any) => <option key={m.method_id} value={m.method_code}>{m.method_name}</option>)}
            </Select>
          </Field>
          <Field label=" "><label className="flex h-9 items-center gap-2 text-sm"><input type="checkbox" checked={f.pay_now} onChange={e => setF({ ...f, pay_now: e.target.checked })} /> Pay immediately</label></Field>
        </div>
        {err && <div className="text-sm text-red-600">{err}</div>}
        <div className="flex justify-end gap-2 pt-2">
          <button className="btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={busy || !f.gross_amount} onClick={save}>{busy ? 'Posting…' : 'Post Salary'}</button>
        </div>
      </div>
    </Modal>
  );
}

/* ---------------- Capital & Drawings ---------------- */
function CapitalTab() {
  const qc = useQueryClient();
  const [f, setF] = useState({ type: 'CAPITAL', amount: '', payment_method: 'CASH', date: new Date().toISOString().slice(0, 10), narration: '' });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const methods = useQuery({ queryKey: ['paymethods'], queryFn: () => get('/api/payment-methods?limit=100') });
  const { data } = useQuery({ queryKey: ['capital-journals'], queryFn: () => get('/api/journal?limit=100') });
  const capRows = (data?.rows || []).filter((j: any) => j.ref_type === 'CAPITAL' || j.ref_type === 'DRAWING');
  const save = async () => {
    setErr(''); setBusy(true);
    try { await post('/api/finance/capital', { ...f, amount: Number(f.amount) }); setF({ ...f, amount: '', narration: '' }); qc.invalidateQueries({ queryKey: ['capital-journals'] }); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <Card className="lg:col-span-2">
        <h3 className="border-b border-slate-100 p-3 font-bold text-navy-900">Owner Capital / Drawings</h3>
        <div className="space-y-3 p-4">
          <Field label="Type">
            <Select value={f.type} onChange={e => setF({ ...f, type: e.target.value })}>
              <option value="CAPITAL">Capital Investment (money in)</option>
              <option value="DRAWING">Drawings (money out)</option>
            </Select>
          </Field>
          <Field label="Amount *"><Input type="number" min="0.01" step="0.01" value={f.amount} onChange={e => setF({ ...f, amount: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date"><Input type="date" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></Field>
            <Field label="Paid Via">
              <Select value={f.payment_method} onChange={e => setF({ ...f, payment_method: e.target.value })}>
                {(methods.data?.rows || []).map((m: any) => <option key={m.method_id} value={m.method_code}>{m.method_name}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Narration"><Input value={f.narration} onChange={e => setF({ ...f, narration: e.target.value })} placeholder="Optional" /></Field>
          {err && <div className="text-sm text-red-600">{err}</div>}
          <button className="btn-primary w-full" disabled={busy || !f.amount} onClick={save}>{busy ? 'Posting…' : f.type === 'CAPITAL' ? 'Record Capital' : 'Record Drawings'}</button>
        </div>
      </Card>
      <Card className="lg:col-span-3">
        <h3 className="border-b border-slate-100 p-3 font-bold text-navy-900">History</h3>
        <Table head={<><Th>JE #</Th><Th>Date</Th><Th>Narration</Th><Th>Type</Th><Th>Status</Th></>}>
          {capRows.map((j: any) => (
            <tr key={j.je_id} className="hover:bg-slate-50">
              <Td>{j.je_no}</Td><Td>{fmtDate(j.je_date)}</Td><Td className="max-w-56 truncate">{j.narration}</Td>
              <Td><Badge tone={j.ref_type === 'CAPITAL' ? 'green' : 'amber'}>{j.ref_type}</Badge></Td>
              <Td><Badge tone={j.status === 'POSTED' ? 'green' : 'slate'}>{j.status}</Badge></Td>
            </tr>
          ))}
          {!capRows.length && <tr><td colSpan={5}><Empty msg="No capital or drawings recorded" /></td></tr>}
        </Table>
      </Card>
    </div>
  );
}

/* ---------------- Reconciliation ---------------- */
function ReconcileTab() {
  const { data, isLoading, refetch, isFetching } = useQuery({ queryKey: ['reconcile'], queryFn: () => get('/api/finance/reconcile') });
  const tone: any = { PASS: 'green', WARN: 'amber', FAIL: 'red', INFO: 'slate' };
  return (
    <Card>
      <div className="flex items-center justify-between border-b border-slate-100 p-3">
        <h3 className="font-bold text-navy-900">Financial Reconciliation Checks</h3>
        <button className="btn-outline !py-1 !text-xs" onClick={() => refetch()} disabled={isFetching}>{isFetching ? 'Checking…' : 'Re-run Checks'}</button>
      </div>
      {isLoading ? <Spinner /> : (
        <>
          <div className="flex gap-4 border-b border-slate-100 px-4 py-3 text-sm">
            <span className="font-semibold text-brand-700">{data.summary.pass} passed</span>
            <span className="font-semibold text-amber-600">{data.summary.warn} warnings</span>
            <span className="font-semibold text-red-600">{data.summary.fail} failed</span>
            <span className="text-slate-400">{data.summary.info} info</span>
          </div>
          <Table head={<><Th>Check</Th><Th>Status</Th><Th>Detail</Th></>}>
            {data.checks.map((c: any, i: number) => (
              <tr key={i} className="hover:bg-slate-50">
                <Td className="font-medium">{c.check}</Td>
                <Td><Badge tone={tone[c.status] || 'slate'}>{c.status}</Badge></Td>
                <Td className="text-xs text-slate-600">{c.detail}</Td>
              </tr>
            ))}
          </Table>
        </>
      )}
    </Card>
  );
}

/* ---------------- Manual Journal ---------------- */
function NewJournalModal({ open, onClose, onDone }: any) {
  const accounts = useQuery({ queryKey: ['accounts'], queryFn: () => get('/api/accounts?limit=500'), enabled: open });
  const [f, setF] = useState({ je_date: new Date().toISOString().slice(0, 10), narration: '', ref_type: 'MANUAL', ref_no: '' });
  const [lines, setLines] = useState([{ account_id: '', dr: '', cr: '', narration: '' }, { account_id: '', dr: '', cr: '', narration: '' }]);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const acctList = (accounts.data?.rows || []).filter((a: any) => a.is_group !== 'Y' && a.status === 'A');
  const sumDr = lines.reduce((s, l) => s + (Number(l.dr) || 0), 0);
  const sumCr = lines.reduce((s, l) => s + (Number(l.cr) || 0), 0);
  const setLine = (i: number, k: string, v: any) => setLines(lines.map((l, j) => j === i ? { ...l, [k]: v } : l));
  const save = async () => {
    setErr(''); setBusy(true);
    try {
      await post('/api/finance/journal', { ...f,
        lines: lines.filter(l => l.account_id).map(l => ({ account_id: Number(l.account_id), dr: Number(l.dr) || 0, cr: Number(l.cr) || 0, narration: l.narration || null })) });
      onDone();
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title="New Journal Entry" wide>
      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-3">
          <Field label="Date"><Input type="date" value={f.je_date} onChange={e => setF({ ...f, je_date: e.target.value })} /></Field>
          <Field label="Ref Type">
            <Select value={f.ref_type} onChange={e => setF({ ...f, ref_type: e.target.value })}>
              <option value="MANUAL">Manual</option><option value="OPENING">Opening Balance</option>
              <option value="ADJUSTMENT">Adjustment</option><option value="OTHER">Other</option>
            </Select>
          </Field>
          <Field label="Ref No"><Input value={f.ref_no} onChange={e => setF({ ...f, ref_no: e.target.value })} placeholder="Optional" /></Field>
        </div>
        <Field label="Narration *"><Input value={f.narration} onChange={e => setF({ ...f, narration: e.target.value })} placeholder="e.g. Opening balances as at 01-Jul-2026" /></Field>
        <Table head={<><Th>Account</Th><Th className="text-right">Debit</Th><Th className="text-right">Credit</Th><Th>Narration</Th><Th></Th></>}>
          {lines.map((l, i) => (
            <tr key={i}>
              <Td>
                <Select value={l.account_id} onChange={e => setLine(i, 'account_id', e.target.value)} className="!w-56">
                  <option value="">Select…</option>
                  {acctList.map((a: any) => <option key={a.account_id} value={a.account_id}>{a.account_code} {a.account_name}</option>)}
                </Select>
              </Td>
              <Td><Input type="number" min="0" step="0.01" value={l.dr} onChange={e => setLine(i, 'dr', e.target.value)} className="!w-28 text-right" /></Td>
              <Td><Input type="number" min="0" step="0.01" value={l.cr} onChange={e => setLine(i, 'cr', e.target.value)} className="!w-28 text-right" /></Td>
              <Td><Input value={l.narration} onChange={e => setLine(i, 'narration', e.target.value)} className="!w-40" /></Td>
              <Td><button className="btn-ghost !px-2 !py-1 text-red-500" onClick={() => setLines(lines.filter((_, j) => j !== i))}>✕</button></Td>
            </tr>
          ))}
        </Table>
        <button className="btn-outline !py-1 !text-xs" onClick={() => setLines([...lines, { account_id: '', dr: '', cr: '', narration: '' }])}>+ Add line</button>
        <div className={`flex justify-end gap-6 border-t border-slate-100 pt-3 text-sm font-bold ${Math.abs(sumDr - sumCr) < 0.005 ? 'text-brand-700' : 'text-red-600'}`}>
          <span>Total Dr: {fmt(sumDr)}</span><span>Total Cr: {fmt(sumCr)}</span>
          <span>{Math.abs(sumDr - sumCr) < 0.005 ? '✓ Balanced' : `Diff: ${fmt(sumDr - sumCr)}`}</span>
        </div>
        {err && <div className="text-sm text-red-600">{err}</div>}
        <div className="flex justify-end gap-2">
          <button className="btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={busy || !f.narration || Math.abs(sumDr - sumCr) >= 0.005 || sumDr <= 0} onClick={save}>{busy ? 'Posting…' : 'Post Journal'}</button>
        </div>
      </div>
    </Modal>
  );
}
