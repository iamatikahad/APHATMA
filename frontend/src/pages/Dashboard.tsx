import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { get, fmt } from '../lib/api';
import { Card, Stat, Spinner, ErrorBox, PageHeader } from '../components/ui';
import { DollarSign, ShoppingCart, Truck, Wallet, Boxes, AlertTriangle, CalendarClock, Hourglass, Users, HandCoins, LineChart, PieChart } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

export default function Dashboard() {
  const { data, isLoading, error } = useQuery({ queryKey: ['dashboard'], queryFn: () => get('/api/dashboard'), refetchInterval: 60000 });
  if (isLoading) return <Spinner />;
  if (error) return <ErrorBox msg={(error as Error).message} />;
  const k = data.kpis;

  return (
    <div>
      <PageHeader title="Dashboard" sub="Real-time pharmacy performance" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        <Stat label="Sales Today" value={fmt(k.sales_today)} icon={<DollarSign size={20} />} tone="emerald" />
        <Stat label="Purchases Today" value={fmt(k.purch_today)} icon={<Truck size={20} />} tone="navy" />
        <Stat label="Profit Today" value={fmt(k.profit_today)} icon={<LineChart size={20} />} tone="sky" />
        <Stat label="Expenses Today" value={fmt(k.exp_today)} icon={<Wallet size={20} />} tone="amber" />
        <Stat label="Inventory Value" value={fmt(k.inv_value)} icon={<Boxes size={20} />} tone="navy" />
        <Stat label="Medicines" value={k.med_count} icon={<ShoppingCart size={20} />} />
        <Stat label="Low Stock" value={k.low_stock} icon={<AlertTriangle size={20} />} tone={k.low_stock > 0 ? 'amber' : 'emerald'} />
        <Stat label="Expired Stock" value={k.expired} icon={<AlertTriangle size={20} />} tone={k.expired > 0 ? 'red' : 'emerald'} />
        <Stat label="Near Expiry" value={k.near_expiry} icon={<CalendarClock size={20} />} tone={k.near_expiry > 0 ? 'amber' : 'emerald'} />
        <Stat label="Customer Dues" value={fmt(k.cust_due)} icon={<Users size={20} />} tone="sky" />
        <Stat label="Supplier Payable" value={fmt(k.supp_due)} icon={<HandCoins size={20} />} tone="red" />
        <Stat label="Net Profit Today" value={fmt(k.net_profit_today)} icon={<LineChart size={20} />} tone={Number(k.net_profit_today) < 0 ? 'red' : 'emerald'} />
        <Stat label="Net Profit (Month)" value={fmt(k.net_profit_month)} icon={<LineChart size={20} />} tone={Number(k.net_profit_month) < 0 ? 'red' : 'emerald'} />
        <Stat label="Net Profit (YTD)" value={fmt(k.net_profit_ytd)} icon={<LineChart size={20} />} tone={Number(k.net_profit_ytd) < 0 ? 'red' : 'emerald'} />
        <Stat label="Cash Balance" value={fmt(k.cash_balance)} icon={<Wallet size={20} />} tone="navy" />
        <Stat label="Bank Balance" value={fmt(k.bank_balance)} icon={<HandCoins size={20} />} tone="sky" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h3 className="mb-4 font-bold text-navy-900">Sales — Last 30 Days</h3>
          <div className="h-64">
            <ResponsiveContainer>
              <AreaChart data={data.daily || []}>
                <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0d9488" stopOpacity={0.25} /><stop offset="100%" stopColor="#0d9488" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="d" tickFormatter={(v: string) => new Date(v).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })} tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: any) => fmt(v)} labelFormatter={(v: any) => new Date(v).toLocaleDateString('en-GB')} />
                <Area type="monotone" dataKey="v" stroke="#0d9488" fill="url(#g1)" strokeWidth={2} name="Sales" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5">
          <h3 className="mb-4 font-bold text-navy-900">Monthly Sales</h3>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={data.monthly || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="m" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: any) => fmt(v)} />
                <Bar dataKey="v" fill="#1e3a8a" radius={[4, 4, 0, 0]} name="Sales" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
            <h3 className="font-bold text-navy-900">Recent Sales</h3>
            <Link to="/sales" className="text-sm font-medium text-brand-600 hover:underline">View all</Link>
          </div>
          <table className="w-full">
            <thead><tr className="border-b border-slate-100"><th className="th">Invoice</th><th className="th">Date</th><th className="th text-right">Amount</th><th className="th">Status</th></tr></thead>
            <tbody className="divide-y divide-slate-50">
              {(data.recentSales || []).map((s: any) => (
                <tr key={s.sal_id}>
                  <td className="td font-medium text-navy-800">{s.inv_no}</td>
                  <td className="td">{new Date(s.sale_date).toLocaleDateString('en-GB')}</td>
                  <td className="td text-right font-semibold">{fmt(s.net_amount)}</td>
                  <td className="td"><span className={`badge ${s.status === 'CONFIRMED' ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-500'}`}>{s.status}</span></td>
                </tr>
              ))}
              {!(data.recentSales || []).length && <tr><td colSpan={4} className="td py-6 text-center text-slate-400">No sales yet</td></tr>}
            </tbody>
          </table>
        </Card>
        <Card>
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
            <h3 className="font-bold text-navy-900">Recent Purchases</h3>
            <Link to="/purchases" className="text-sm font-medium text-brand-600 hover:underline">View all</Link>
          </div>
          <table className="w-full">
            <thead><tr className="border-b border-slate-100"><th className="th">PO</th><th className="th">Date</th><th className="th text-right">Amount</th><th className="th">Status</th></tr></thead>
            <tbody className="divide-y divide-slate-50">
              {(data.recentPurch || []).map((p: any) => (
                <tr key={p.pur_id}>
                  <td className="td font-medium text-navy-800">{p.pur_no}</td>
                  <td className="td">{new Date(p.pur_date).toLocaleDateString('en-GB')}</td>
                  <td className="td text-right font-semibold">{fmt(p.net_amount)}</td>
                  <td className="td"><span className={`badge ${p.status === 'CONFIRMED' ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-500'}`}>{p.status}</span></td>
                </tr>
              ))}
              {!(data.recentPurch || []).length && <tr><td colSpan={4} className="td py-6 text-center text-slate-400">No purchases yet</td></tr>}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}
