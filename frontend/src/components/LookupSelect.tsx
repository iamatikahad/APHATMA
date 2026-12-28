import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { get, post } from '../lib/api';
import { Input, Select, Field, Modal, ErrorBox } from './ui';
import { Plus } from 'lucide-react';

// Reusable lookup dropdown with "+ Add New" inline modal.
// cfg: { endpoint, valueKey, labelKey, fields:[{key,label,type?,required?,options?}], map?: (form)=>body, extraQuery? }
export default function LookupSelect({ endpoint, valueKey, labelKey, value, onChange, onSelect, fields, map, placeholder = 'Select…', allowAdd = true, queryExtra = '' }: any) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<any>({});
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const { data } = useQuery({ queryKey: [endpoint, 'lkp', queryExtra], queryFn: () => get(`${endpoint}?limit=1000${queryExtra}`) });
  const rows = data?.rows || [];

  const save = async () => {
    setErr(''); setBusy(true);
    try {
      const body = map ? map(form) : { ...form };
      for (const k of Object.keys(body)) if (body[k] === '') body[k] = undefined;
      const r = await post(endpoint, body);
      await qc.invalidateQueries({ queryKey: [endpoint] });
      const id = r.id ?? r[`${endpoint.split('/').pop().replace(/s$/, '')}_id`] ?? Object.values(r)[0];
      setOpen(false); setForm({});
      if (id) {
        onChange(String(id));
        const created = rows.find((x: any) => String(x[valueKey]) === String(id)) || { [valueKey]: id, [labelKey]: form[fields[0].key] };
        onSelect?.(created);
      }
    } catch (e: any) { setErr(e.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="flex gap-1">
      <Select value={value ?? ''} onChange={e => {
        onChange(e.target.value);
        const row = rows.find((x: any) => String(x[valueKey]) === e.target.value);
        onSelect?.(row);
      }} className="flex-1">
        <option value="">{placeholder}</option>
        {rows.map((r: any) => <option key={r[valueKey]} value={r[valueKey]}>{r[labelKey]}</option>)}
      </Select>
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
