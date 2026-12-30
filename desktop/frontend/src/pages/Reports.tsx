import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { get, fmt, BASE, getToken } from '../lib/api';
import { Card, PageHeader, Table, Th, Td, Input, Badge, Empty, Spinner, Select } from '../components/ui';
import { Download, FileSpreadsheet, FileText, Printer } from 'lucide-react';

const MONEY_KEYS = /(amount|_amt|total|value|price|rate|balance|^dr$|^cr$|^net$|paid|due|cogs|profit|sales|subtotal|discount|tax|refund|change|shortage)/i;
const NUM_KEYS = /(qty|_qty$|quantity|invoices|medicines|batches)/i;
const DATE_KEYS = /(date|_at$)/i;
const colType = (k: string) =>
  NUM_KEYS.test(k) && !/value|rate|price/i.test(k) ? 'num' : MONEY_KEYS.test(k) ? 'money' : DATE_KEYS.test(k) ? 'date' : 'text';
const humanize = (k: string) => k.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
const fmtCell = (v: any, k: string) => {
  if (v == null || v === '') return '-';
  const t = colType(k);
  if (t === 'money') return fmt(v);
  if (t === 'num') return Number(v).toLocaleString('en-US', { maximumFractionDigits: 4 });
  if (t === 'date') {
    const d = new Date(v);
    return isNaN(d.getTime()) ? String(v) : d.toISOString().slice(0, 10);
  }
  return String(v);
};

interface ReportMeta { id: string; label: string; hasDates: boolean; hasBranch: boolean }

export default function Reports() {
  const [name, setName] = useState('daily-sales');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [branch, setBranch] = useState('');

  const { data: catalog } = useQuery({
    queryKey: ['report-catalog'],
    queryFn: () => get('/api/reports'),
    staleTime: 600000,
  });
  const groups: { group: string; reports: ReportMeta[] }[] = catalog?.groups || [];
  const meta: ReportMeta | undefined = groups.flatMap(g => g.reports).find(r => r.id === name);

  const { data: branches } = useQuery({
    queryKey: ['branches-all'],
    queryFn: () => get('/api/branches?limit=200'),
    staleTime: 300000,
  });

  const qs = useMemo(() => {
    const p = new URLSearchParams();
    if (from) p.set('from', from);
    if (to) p.set('to', to);
    if (branch) p.set('branch', branch);
    return p.toString();
  }, [from, to, branch]);

  const { data, isLoading, error } = useQuery({
    queryKey: ['report', name, qs],
    queryFn: () => get(`/api/reports/${name}?${qs}`),
  });
  const rows: any[] = data?.rows || [];
  const cols = rows.length ? Object.keys(rows[0]) : [];
  const title = data?.title || meta?.label || name;

  const moneyCols = cols.filter(c => colType(c) === 'money');
  const totals = useMemo(() => {
    const t: Record<string, number> = {};
    rows.forEach(r => moneyCols.forEach(c => { const n = Number(r[c]); if (!isNaN(n)) t[c] = (t[c] || 0) + n; }));
    return t;
  }, [rows, moneyCols.join(',')]);

  const download = async (format: 'pdf' | 'xlsx' | 'csv') => {
    const res = await fetch(`${BASE}/api/reports/${name}/export?format=${format}&${qs}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      alert(j.error || 'Export failed');
      return;
    }
    const blob = await res.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${name}.${format === 'xlsx' ? 'xlsx' : format}`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const branchName = branches?.rows?.find((b: any) => String(b.branch_id) === branch)?.branch_name;

  return (
    <div>
      <PageHeader title="Reports" sub="Database-driven operational & financial reports" />
      <Card>
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-3">
          <Select value={name} onChange={e => setName(e.target.value)} className="!w-64">
            {groups.map(g => (
              <optgroup key={g.group} label={g.group}>
                {g.reports.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
              </optgroup>
            ))}
          </Select>
          {meta?.hasDates !== false && (<>
            <Input type="date" value={from} onChange={e => setFrom(e.target.value)} className="!w-36" title="From date" />
            <span className="text-slate-400">to</span>
            <Input type="date" value={to} onChange={e => setTo(e.target.value)} className="!w-36" title="To date" />
          </>)}
          {meta?.hasBranch && (
            <Select value={branch} onChange={e => setBranch(e.target.value)} className="!w-44">
              <option value="">All Branches</option>
              {(branches?.rows || []).map((b: any) => <option key={b.branch_id} value={b.branch_id}>{b.branch_name}</option>)}
            </Select>
          )}
          <div className="ml-auto flex items-center gap-2">
            <button className="btn-outline" onClick={() => window.print()} title="Print report"><Printer size={15} /> Print</button>
            <button className="btn-outline" onClick={() => download('pdf')} title="Download PDF"><FileText size={15} /> PDF</button>
            <button className="btn-outline" onClick={() => download('xlsx')} title="Download Excel"><FileSpreadsheet size={15} /> Excel</button>
            <button className="btn-ghost !px-2" onClick={() => download('csv')} title="Download CSV"><Download size={15} /></button>
          </div>
        </div>
        {isLoading ? <Spinner /> : error ? <div className="p-4 text-sm text-red-600">{(error as Error).message}</div> : (
          <div className="max-h-[65vh] overflow-auto">
            <Table head={<>{cols.map(c => <Th key={c} className={colType(c) === 'text' ? '' : 'text-right'}>{humanize(c)}</Th>)}</>}>
              {rows.map((r: any, i: number) => (
                <tr key={i} className="hover:bg-slate-50">
                  {cols.map(c => (
                    <Td key={c} className={colType(c) === 'text' ? '' : 'text-right font-medium'}>
                      {c === 'status' ? <Badge tone={String(r[c]).includes('EXPIRED') ? 'red' : String(r[c]).includes('NEAR') ? 'amber' : r[c] === 'CONFIRMED' ? 'green' : 'slate'}>{String(r[c] ?? '-')}</Badge> : fmtCell(r[c], c)}
                    </Td>
                  ))}
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={cols.length || 1}><Empty /></td></tr>}
            </Table>
            {moneyCols.length > 0 && rows.length > 0 && (
              <div className="flex flex-wrap gap-x-6 gap-y-1 border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-sm">
                {moneyCols.map(c => (
                  <span key={c} className="font-semibold text-navy-900">{humanize(c)}: <span className="text-brand-700">{fmt(totals[c] || 0)}</span></span>
                ))}
              </div>
            )}
          </div>
        )}
      </Card>

      {/* print-only branded report */}
      <div id="report-print" className="print-only bg-white p-6 text-sm">
        <div className="mb-1 text-lg font-bold text-navy-900">A Pharma ERP</div>
        <div className="mb-3 text-[11px] text-slate-500">Powered by Kignature LLC · © 2026 Kignature LLC. All Rights Reserved.</div>
        <div className="mb-1 text-base font-bold uppercase tracking-wide text-brand-700">{title}</div>
        <div className="mb-3 text-xs text-slate-600">
          {[from && `From: ${from}`, to && `To: ${to}`, branchName && `Branch: ${branchName}`].filter(Boolean).join('   ·   ')}
          {'   ·   '}Generated: {new Date().toLocaleString()}
        </div>
        <table className="w-full border-collapse text-[11px]">
          <thead>
            <tr>
              {cols.map(c => <th key={c} className="border border-slate-300 bg-navy-800 px-2 py-1.5 text-left font-semibold text-white">{humanize(c)}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r: any, i: number) => (
              <tr key={i}>
                {cols.map(c => <td key={c} className={`border border-slate-300 px-2 py-1 ${colType(c) === 'text' ? '' : 'text-right'}`}>{fmtCell(r[c], c)}</td>)}
              </tr>
            ))}
            {moneyCols.length > 0 && rows.length > 0 && (
              <tr className="font-bold">
                {cols.map(c => (
                  <td key={c} className="border border-slate-400 bg-slate-100 px-2 py-1 text-right">
                    {moneyCols.includes(c) ? fmt(totals[c] || 0) : cols.indexOf(c) === 0 ? 'TOTAL' : ''}
                  </td>
                ))}
              </tr>
            )}
          </tbody>
        </table>
        {!rows.length && <div className="py-6 text-center text-slate-500">No records found.</div>}
      </div>
    </div>
  );
}
