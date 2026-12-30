import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { get, post, put, del, fmt } from '../lib/api';
import { Card, PageHeader, Table, Th, Td, Input, Select, Field, Modal, Badge, Empty, Spinner, ErrorBox, Tabs } from '../components/ui';
import { Plus, Pencil, Trash2, Search, X } from 'lucide-react';

// Generic master CRUD page.
// cfg: { title, endpoint, cols:[{key,label,type?,options?,required?}], search?, extra?(), tabs? }
export default function MasterPage({ title, endpoint, cols, searchCols, initial, sub }: any) {
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState<any>(null); // null=closed, {}=new, row=edit
  const [err, setErr] = useState('');
  const [showAdv, setShowAdv] = useState(false);
  useEffect(() => { if (!edit) setShowAdv(false); }, [edit]);
  const { data, isLoading } = useQuery({
    queryKey: [endpoint, q],
    queryFn: () => get(`${endpoint}?limit=500${q ? `&q=${encodeURIComponent(q)}` : ''}`),
  });

  const pk = cols.find((c: any) => c.pk)?.key || 'id';
  const visible = cols.filter((c: any) => !c.hide);

  const save = async () => {
    setErr('');
    const missing = cols.find((c: any) => c.required && c.key !== pk && !c.noForm && (edit[c.key] === undefined || edit[c.key] === ''));
    if (missing) return setErr(`${missing.label} is required`);
    try {
      const body: any = {};
      for (const c of cols) if (edit[c.key] !== undefined && edit[c.key] !== '') {
        const v = edit[c.key];
        body[c.key] = typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : v;
      }
      if (edit[pk]) await put(`${endpoint}/${edit[pk]}`, body); else await post(endpoint, body);
      setEdit(null); qc.invalidateQueries({ queryKey: [endpoint] });
    } catch (e: any) { setErr(e.message); }
  };
  const remove = async (id: any) => {
    if (!confirm('Delete this record?')) return;
    try { await del(`${endpoint}/${id}`); qc.invalidateQueries({ queryKey: [endpoint] }); }
    catch (e: any) { alert(e.message); }
  };

  return (
    <div>
      <PageHeader title={title} sub={sub}
        actions={<button className="btn-emerald" onClick={() => setEdit({ ...initial })}><Plus size={16} /> Add New</button>} />
      <Card>
        <div className="border-b border-slate-100 p-3">
          <div className="relative max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input className="!py-2 pl-9" placeholder="Search…" value={q} onChange={e => setQ(e.target.value)} />
          </div>
        </div>
        {isLoading ? <Spinner /> : (
          <Table head={<>{visible.map((c: any) => <Th key={c.key}>{c.label}</Th>)}<Th className="w-24"></Th></>}>
            {(data?.rows || []).map((r: any) => (
              <tr key={r[pk]} className="hover:bg-slate-50">
                {visible.map((c: any) => (
                  <Td key={c.key}>
                    {c.render ? c.render(r) : c.type === 'badge' ? <Badge tone={r[c.key] === 'A' || r[c.key] === 'Y' ? 'green' : 'slate'}>{r[c.key]}</Badge> : String(r[c.key] ?? '-')}
                  </Td>
                ))}
                <Td>
                  <div className="flex gap-1">
                    {(() => {
                      const editing = !!edit && edit[pk] != null && String(edit[pk]) === String(r[pk]);
                      return (
                        <button className="btn-ghost !px-2 !py-1" title="Edit"
                          onClick={() => setEdit({ ...r })}>
                          <Pencil size={15} strokeWidth={editing ? 0 : 1.8}
                            fill={editing ? 'currentColor' : 'none'}
                            className={editing ? 'text-navy-700' : 'text-navy-600'} />
                        </button>
                      );
                    })()}
                    <button className="btn-ghost !px-2 !py-1 text-red-500" onClick={() => remove(r[pk])}><Trash2 size={15} /></button>
                  </div>
                </Td>
              </tr>
            ))}
            {!(data?.rows || []).length && <tr><td colSpan={visible.length + 1}><Empty /></td></tr>}
          </Table>
        )}
      </Card>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.[pk] ? 'Edit' : 'New'}>
        {!edit ? null : (<>
        <ErrorBox msg={err} />
        {(() => {
          const isEdit = !!edit?.[pk];
          const advOpen = showAdv || isEdit;
          const formCols = cols.filter((c: any) => c.key !== pk && !c.noForm);
          const primary = formCols.filter((c: any) => !c.advanced);
          const advanced = formCols.filter((c: any) => c.advanced);
          const renderField = (c: any) => (
            <Field key={c.key} label={c.label + (c.required ? ' *' : '')} className={c.full ? 'sm:col-span-2' : ''}>
              {(c.type === 'select' || (c.type === 'badge' && c.options)) ? (
                <Select value={edit[c.key] ?? ''} onChange={e => setEdit({ ...edit, [c.key]: e.target.value })}>
                  <option value="">—</option>
                  {(c.options || []).map((o: any) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
                </Select>
              ) : c.type === 'textarea' ? (
                <textarea className="input" rows={2} value={edit[c.key] ?? ''} onChange={e => setEdit({ ...edit, [c.key]: e.target.value })} />
              ) : (
                <Input type={c.type === 'number' ? 'number' : c.type === 'date' ? 'date' : 'text'} step="any"
                  value={edit[c.key] ?? ''} onChange={e => setEdit({ ...edit, [c.key]: e.target.value })} />
              )}
            </Field>
          );
          return (<>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {primary.map(renderField)}
            </div>
            {advanced.length > 0 && (
              <div className="mt-3">
                <button type="button" onClick={() => setShowAdv(v => !v)}
                  className="text-xs font-medium text-navy-600 hover:text-navy-800">
                  {advOpen ? '▾' : '▸'} More Details (Optional)
                </button>
                {advOpen && (
                  <div className="mt-2 grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2">
                    {advanced.map(renderField)}
                  </div>
                )}
              </div>
            )}
          </>);
        })()}
        <div className="mt-5 flex justify-end gap-2">
          <button className="btn-outline" onClick={() => setEdit(null)}>Cancel</button>
          <button className="btn-emerald" onClick={save}>Save</button>
        </div>
        </>)}
      </Modal>
    </div>
  );
}

export function useLookup(endpoint: string) {
  const { data } = useQuery({ queryKey: [endpoint, 'all'], queryFn: () => get(`${endpoint}?limit=1000`) });
  return data?.rows || [];
}
