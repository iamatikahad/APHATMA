import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { X, Loader2 } from 'lucide-react';

export const cn = (...a: any[]) => twMerge(clsx(a));

export function Card({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('card', className)} {...p} />;
}

export function Stat({ label, value, icon, tone = 'navy' }: { label: string; value: React.ReactNode; icon?: React.ReactNode; tone?: string }) {
  const tones: Record<string, string> = {
    navy: 'bg-navy-50 text-navy-700', emerald: 'bg-brand-50 text-brand-700',
    amber: 'bg-amber-50 text-amber-600', red: 'bg-red-50 text-red-600', sky: 'bg-sky-50 text-sky-600',
  };
  return (
    <Card className="flex items-center gap-4 p-4">
      {icon && <div className={cn('flex h-11 w-11 items-center justify-center rounded-xl', tones[tone] || tones.navy)}>{icon}</div>}
      <div className="min-w-0">
        <div className="truncate text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
        <div className="truncate text-xl font-bold text-slate-800">{value}</div>
      </div>
    </Card>
  );
}

export function Badge({ children, tone = 'slate' }: { children: React.ReactNode; tone?: string }) {
  const tones: Record<string, string> = {
    slate: 'bg-slate-100 text-slate-600', green: 'bg-brand-100 text-brand-700', red: 'bg-red-100 text-red-700',
    amber: 'bg-amber-100 text-amber-700', blue: 'bg-sky-100 text-sky-700', navy: 'bg-navy-100 text-navy-700',
  };
  return <span className={cn('badge', tones[tone])}>{children}</span>;
}

export function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return <div className={className}><label className="label">{label}</label>{children}</div>;
}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input(props, ref) {
  return <input ref={ref} {...props} className={cn('input', props.className)} />;
});
export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn('input', props.className)} />;
}
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn('input', props.className)} />;
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  React.useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-navy-950/50 p-4 backdrop-blur-sm print:static print:overflow-visible print:bg-transparent print:p-0 print:backdrop-blur-none" onClick={onClose}>
      <div className={cn('card my-8 w-full p-5', wide ? 'max-w-4xl' : 'max-w-lg')} onClick={e => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-navy-900">{title}</h3>
          <button className="btn-ghost -mr-2 !p-1.5" onClick={onClose}><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Table({ head, children }: { head: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead><tr className="border-b border-slate-200 bg-slate-50">{head}</tr></thead>
        <tbody className="divide-y divide-slate-100">{children}</tbody>
      </table>
    </div>
  );
}
export const Th = ({ children, className }: any) => <th className={cn('th', className)}>{children}</th>;
export const Td = ({ children, className }: any) => <td className={cn('td', className)}>{children}</td>;

export function Empty({ msg = 'No records found' }: { msg?: string }) {
  return <div className="py-10 text-center text-sm text-slate-400">{msg}</div>;
}
export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-400"><Loader2 className="animate-spin" size={18} />{label}</div>;
}
export function ErrorBox({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{msg}</div>;
}
export function PageHeader({ title, sub, actions }: { title: string; sub?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-xl font-bold text-navy-900">{title}</h1>{sub && <p className="text-sm text-slate-500">{sub}</p>}</div>
      {actions}
    </div>
  );
}
export function Tabs({ tabs, active, onChange }: { tabs: { id: string; label: string }[]; active: string; onChange: (id: string) => void }) {
  return (
    <div className="mb-4 flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
      {tabs.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)}
          className={cn('rounded-md px-3.5 py-1.5 text-sm font-medium transition', active === t.id ? 'bg-white text-navy-800 shadow-sm' : 'text-slate-500 hover:text-slate-700')}>
          {t.label}
        </button>
      ))}
    </div>
  );
}
