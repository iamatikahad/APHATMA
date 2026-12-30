import React from 'react';
import { Card, PageHeader } from '../components/ui';
import { Pill, Building2, Code2, Database, ShieldCheck } from 'lucide-react';

const VERSION = '1.1.0';

export default function About() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="About A Pharma ERP" sub="Software information and developer details" />
      <Card className="p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-white"><Pill size={28} /></div>
          <div>
            <div className="text-xl font-bold text-navy-900">A Pharma ERP</div>
            <div className="text-sm text-slate-500">Enterprise Edition · Version {VERSION}</div>
          </div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Info icon={<Building2 size={16} />} label="Developer" value="Kignature LLC" />
          <Info icon={<Code2 size={16} />} label="Product" value="A Pharma ERP — Pharmacy ERP" />
          <Info icon={<Database size={16} />} label="Database" value="Oracle Database 19c" />
          <Info icon={<ShieldCheck size={16} />} label="Security" value="JWT auth, RBAC, refresh rotation, rate limiting" />
        </div>
        <div className="mt-5 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
          <p>A Pharma ERP is a complete retail pharmacy management system covering medicines, batch-wise inventory,
          purchases, POS billing, returns, expenses, double-entry accounting and reports — built on a modern
          React + Node.js stack with an Oracle 19c backend.</p>
          <p className="mt-2 font-medium text-navy-800">© 2026 Kignature LLC. All Rights Reserved.</p>
          <p className="mt-1 text-xs text-slate-400">Powered by Kignature LLC</p>
        </div>
      </Card>
    </div>
  );
}

function Info({ icon, label, value }: any) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-slate-100 p-3">
      <div className="mt-0.5 text-brand-600">{icon}</div>
      <div><div className="text-xs uppercase tracking-wide text-slate-400">{label}</div><div className="text-sm font-semibold text-navy-800">{value}</div></div>
    </div>
  );
}
