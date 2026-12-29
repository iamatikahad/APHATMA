import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { get, post } from '../lib/api';
import { Input, Select, Field, Modal, ErrorBox } from './ui';
import { Plus, Search } from 'lucide-react';

// token match: every whitespace/punctuation-separated term must appear
// (case-insensitive, any order) inside the haystack
const tokens = (s: string) => (String(s || '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || []);
const matchTokens = (hay: string, q: string) => {
  const t = tokens(q);
  if (!t.length) return true;
  const h = String(hay || '').toLowerCase();
  return t.every(x => h.includes(x));
};

// Reusable lookup dropdown with "+ Add New" inline modal and multi-word search.
// cfg: { endpoint, valueKey, labelKey, fields:[{key,label,type?,required?,options?}], map?: (form)=>body, extraQuery? }
export default function LookupSelect({ endpoint, valueKey, labelKey, value, onChange, onSelect, fields, map, placeholder = 'Select…', allowAdd = true, queryExtra = '' }: any) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<any>({});
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const [selLabel, setSelLabel] = useState('');
  const blurTimer = useRef<any>(null);
  const { data } = useQuery({ queryKey: [endpoint, 'lkp', queryExtra], queryFn: () => get(`${endpoint}?limit=1000${queryExtra}`) });
  const rows = data?.rows || [];

  const selected = rows.find((x: any) => String(x[valueKey]) === String(value));
  const displayLabel = selLabel || selected?.[labelKey] || '';

  // external value cleared -> clear local label
  useEffect(() => { if (!value) setSelLabel(''); }, [value]);

  const filtered = useMemo(
    () => rows.filter((r: any) => matchTokens(`${r[labelKey]} ${r[valueKey]}`, text)),
    [rows, text, labelKey, valueKey]);

  const pick = (r: any) => {
    if (!r) { onChange(''); onSelect?.(undefined); setSelLabel(''); setText(''); setFocused(false); return; }
    onChange(String(r[valueKey]));
    onSelect?.(r);
    setSelLabel(String(r[labelKey] ?? ''));
    setText('');
    setFocused(false);
  };

  const save = async () => {
    setErr(''); setBusy(true);
    try {
      const body = map ? map(form) : { ...form };
      for (const k of Object.keys(body)) {
        if (body[k] === '') body[k] = undefined;
        else if (typeof body[k] === 'string') body[k] = body[k].trim().replace(/\s+/g, ' ');
      }
      const r = await post(endpoint, body);
      await qc.invalidateQueries({ queryKey: [endpoint] });
      const id = r.id ?? r[`${endpoint.split('/').pop().replace(/s$/, '')}_id`] ?? Object.values(r)[0];
      setOpen(false); setForm({});
      if (id) {
        const label = String(form[fields[0].key] ?? '');
        onChange(String(id));
        const created = rows.find((x: any) => String(x[valueKey]) === String(id)) || { [valueKey]: id, [labelKey]: label };
        onSelect?.(created);
        setSelLabel(label);
        setText('');
      }
    } catch (e: any) { setErr(e.message); }
    finally { setBusy(false); }
  };

  const showList = focused && !open;

  return (
    <div className="flex gap-1">
      <div className="relative flex-1">
        <Search size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <Input
          className="!pl-8"
          placeholder={placeholder}
          value={focused ? text : displayLabel}
          onFocus={() => { clearTimeout(blurTimer.current); setFocused(true); setText(''); }}
          onChange={e => { setText(e.target.value); setFocused(true); }}
          onBlur={() => { blurTimer.current = setTimeout(() => setFocused(false), 150); }}
        />
        {showList && (
          <div className="absolute z-30 mt-1 max-h-60 w-full overflow-auto rounded-md border border-slate-200 bg-white shadow-lg">
            <button type="button"
              className="w-full px-3 py-1.5 text-left text-sm text-slate-400 hover:bg-slate-50"
              onMouseDown={e => e.preventDefault()}
              onClick={() => pick(null)}>
              — {placeholder.replace('…', '')}
            </button>
            {filtered.slice(0, 100).map((r: any) => (
              <button type="button" key={r[valueKey]}
                className={`w-full px-3 py-1.5 text-left text-sm hover:bg-brand-50 ${String(r[valueKey]) === String(value) ? 'bg-brand-50 font-medium text-navy-800' : 'text-slate-700'}`}
                onMouseDown={e => e.preventDefault()}
                onClick={() => pick(r)}>
                {r[labelKey]}
              </button>
            ))}
            {!filtered.length && <div className="px-3 py-2 text-sm text-slate-400">No matches</div>}
          </div>
        )}
      </div>
      {allowAdd && (
        <button type="button" className="btn-outline !px-2" title="Add new" onClick={() => { setForm({}); setErr(''); setOpen(true); }}><Plus size={15} /></button>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title={`Add New — ${placeholder.replace('…', '')}`}>
        <ErrorBox msg={err} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {fields.map((f: any) => (
            <Field key={f.key} label={f.label + (f.required ? ' *' : '')} className={f.full ? 'sm:col-span-2' : ''}>
              {f.type === 'select' ? (
                <Select value={form[f.key] ?? ''} onChange={e => setForm({ ...form, [f.key]: e.target.value })}>
                  <option value="">—</option>
                  {(f.options || []).map((o: any) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
                </Select>
              ) : f.type === 'textarea' ? (
                <textarea className="input" rows={2} value={form[f.key] ?? ''} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
              ) : (
                <Input type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'} step="any"
                  value={form[f.key] ?? ''} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
              )}
            </Field>
          ))}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn-outline" onClick={() => setOpen(false)}>Cancel</button>
          <button className="btn-emerald" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </Modal>
    </div>
  );
}
