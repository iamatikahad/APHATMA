import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { get, post, put, fmt } from '../lib/api';
import { Card, PageHeader, Table, Th, Td, Input, Select, Field, Modal, Badge, Empty, Spinner, ErrorBox, Tabs } from '../components/ui';
import { Plus, Pencil, Search, Package } from 'lucide-react';
import LookupSelect from '../components/LookupSelect';
import { useLookup } from '../components/MasterPage';

const empty = { med_code: '', barcode: '', med_name: '', generic_name: '', generic_id: '', manufacturer_id: '', category_id: '', strength: '', dosage_form_id: '', unit_id: '', purchase_price: '', sale_price: '', reorder_level: '', description: '', status: 'A' };

export default function Medicines() {
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [edit, setEdit] = useState<any>(null);
  const [err, setErr] = useState('');
  const [stockMed, setStockMed] = useState<any>(null);
  const [tab, setTab] = useState('all');

  const apiStatus = tab === 'all' ? 'ALL' : tab === 'inactive' ? 'I' : 'A';
  const { data, isLoading } = useQuery({
    queryKey: ['medicines', q, cat, tab],
    queryFn: () => get(`/api/medicines?limit=300&status=${apiStatus}${q ? `&q=${encodeURIComponent(q)}` : ''}${cat ? `&category=${cat}` : ''}`),
  });
  const categories = useLookup('/api/categories');
  const { data: stock } = useQuery({ queryKey: ['med-stock', stockMed?.med_id], enabled: !!stockMed, queryFn: () => get(`/api/medicines/${stockMed.med_id}/stock`) });

  const rows = (data?.rows || []).filter((m: any) => tab === 'all' ? true : tab === 'low' ? (Number(m.reorder_level) > 0 && m.stock <= m.reorder_level) : true);

  const save = async () => {
    setErr('');
    try {
      const body: any = {};
      for (const k of Object.keys(empty)) if (edit[k] !== '' && edit[k] !== undefined) body[k] = ['purchase_price', 'sale_price', 'reorder_level'].includes(k) ? Number(edit[k]) : edit[k];
      if (edit.med_id) await put(`/api/medicines/${edit.med_id}`, body); else await post('/api/medicines', body);
      setEdit(null); qc.invalidateQueries({ queryKey: ['medicines'] });
    } catch (e: any) { setErr(e.message); }
  };

  return (
    <div>
      <PageHeader title="Medicine Management" sub="Master data, pricing and stock"
        actions={<button className="btn-emerald" onClick={() => setEdit({ ...empty })}><Plus size={16} /> Add Medicine</button>} />
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-3">
          <div className="relative w-full max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input className="!py-2 pl-9" placeholder="Name, generic, code, barcode, manufacturer…" value={q} onChange={e => setQ(e.target.value)} />
          </div>
          <Select value={cat} onChange={e => setCat(e.target.value)} className="!w-48">
            <option value="">All categories</option>
            {categories.map((c: any) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}
          </Select>
          <Tabs active={tab} onChange={setTab} tabs={[{ id: 'all', label: 'All' }, { id: 'low', label: 'Low Stock' }, { id: 'inactive', label: 'Inactive' }]} />
        </div>
        {isLoading ? <Spinner /> : (
          <Table head={<><Th>Code</Th><Th>Medicine</Th><Th>Generic</Th><Th>Manufacturer</Th><Th>Category</Th><Th>Strength</Th><Th className="text-right">Stock</Th><Th className="text-right">Purchase</Th><Th className="text-right">Sale</Th><Th>Status</Th><Th className="w-28"></Th></>}>
            {rows.map((m: any) => (
              <tr key={m.med_id} className="hover:bg-slate-50">
                <Td className="font-mono text-xs">{m.med_code}</Td>
                <Td><div className="font-medium text-navy-900">{m.med_name}</div>{m.barcode && <div className="text-xs text-slate-400">{m.barcode}</div>}</Td>
                <Td className="text-slate-500">{m.generic_master || m.generic_name || '—'}</Td>
                <Td className="text-slate-500">{m.manufacturer_name}</Td>
                <Td className="text-slate-500">{m.category_name}</Td>
                <Td>{m.strength}</Td>
                <Td className="text-right"><Badge tone={m.stock <= m.reorder_level ? 'amber' : 'green'}>{m.stock}</Badge></Td>
                <Td className="text-right">{fmt(m.purchase_price)}</Td>
                <Td className="text-right font-semibold">{fmt(m.sale_price)}</Td>
                <Td><Badge tone={m.status === 'A' ? 'green' : 'slate'}>{m.status === 'A' ? 'Active' : 'Inactive'}</Badge></Td>
                <Td>
                  <div className="flex gap-1">
                    <button className="btn-ghost !px-2 !py-1 text-sky-600" title="Batches" onClick={() => setStockMed(m)}><Package size={15} /></button>
                    <button className="btn-ghost !px-2 !py-1 text-navy-600" onClick={() => setEdit({ ...m })}><Pencil size={15} /></button>
                  </div>
                </Td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={11}><Empty msg="No medicines found" /></td></tr>}
          </Table>
        )}
      </Card>

      <Modal open={!!stockMed} onClose={() => setStockMed(null)} title={`Stock — ${stockMed?.med_name}`} wide>
        {!stock && <Spinner />}
        <Table head={<><Th>Batch</Th><Th>Expiry</Th><Th>Mfg</Th><Th>Warehouse</Th><Th className="text-right">Received</Th><Th className="text-right">On Hand</Th><Th className="text-right">Rate</Th></>}>
          {(stock?.rows || []).map((s: any) => (
            <tr key={s.batch_id}>
              <Td className="font-mono text-xs">{s.batch_no}</Td>
              <Td><Badge tone={new Date(s.expiry_date) < new Date() ? 'red' : new Date(s.expiry_date) < new Date(Date.now() + 90 * 864e5) ? 'amber' : 'green'}>{new Date(s.expiry_date).toLocaleDateString('en-GB')}</Badge></Td>
              <Td>{s.mfg_date ? new Date(s.mfg_date).toLocaleDateString('en-GB') : '-'}</Td>
              <Td>{s.warehouse_name}</Td>
              <Td className="text-right">{s.received_qty}</Td>
              <Td className="text-right font-bold">{s.qty_on_hand}</Td>
              <Td className="text-right">{fmt(s.purchase_rate)}</Td>
            </tr>
          ))}
          {!(stock?.rows || []).length && <tr><td colSpan={7}><Empty msg="No stock batches" /></td></tr>}
        </Table>
      </Modal>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.med_id ? 'Edit Medicine' : 'New Medicine'} wide>
        {!edit ? null : (<>
        <ErrorBox msg={err} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Field label="Medicine Name *"><Input value={edit.med_name} onChange={e => setEdit({ ...edit, med_name: e.target.value })} /></Field>
          <Field label="Code *"><Input value={edit.med_code} onChange={e => setEdit({ ...edit, med_code: e.target.value })} /></Field>
          <Field label="Barcode"><Input value={edit.barcode || ''} onChange={e => setEdit({ ...edit, barcode: e.target.value })} /></Field>
          <Field label="Generic Name">
            <LookupSelect endpoint="/api/generics" valueKey="generic_id" labelKey="generic_name"
              value={edit.generic_id} placeholder="Generic name…"
              onChange={(v: string) => setEdit({ ...edit, generic_id: v })}
              onSelect={(r: any) => setEdit((e: any) => ({ ...e, generic_id: r?.generic_id || '', generic_name: r?.generic_name || '' }))}
              fields={[{ key: 'generic_name', label: 'Generic Name', required: true }, { key: 'description', label: 'Description', full: true }, { key: 'status', label: 'Status', type: 'select', options: [{ value: 'A', label: 'Active' }, { value: 'I', label: 'Inactive' }] }]} />
          </Field>
          <Field label="Manufacturer">
            <LookupSelect endpoint="/api/manufacturers" valueKey="manufacturer_id" labelKey="manufacturer_name"
              value={edit.manufacturer_id} placeholder="Manufacturer…"
              onChange={(v: string) => setEdit({ ...edit, manufacturer_id: v })}
              fields={[{ key: 'manufacturer_name', label: 'Manufacturer Name', required: true }, { key: 'contact_person', label: 'Contact Person' }, { key: 'phone', label: 'Phone' }, { key: 'email', label: 'Email' }, { key: 'address', label: 'Address', type: 'textarea', full: true }, { key: 'status', label: 'Status', type: 'select', options: [{ value: 'A', label: 'Active' }, { value: 'I', label: 'Inactive' }] }]} />
          </Field>
          <Field label="Category">
            <LookupSelect endpoint="/api/categories" valueKey="category_id" labelKey="category_name"
              value={edit.category_id} placeholder="Category…"
              onChange={(v: string) => setEdit({ ...edit, category_id: v })}
              fields={[{ key: 'category_name', label: 'Category Name', required: true }, { key: 'description', label: 'Description', full: true }, { key: 'status', label: 'Status', type: 'select', options: [{ value: 'A', label: 'Active' }, { value: 'I', label: 'Inactive' }] }]} />
          </Field>
          <Field label="Strength"><Input value={edit.strength || ''} onChange={e => setEdit({ ...edit, strength: e.target.value })} placeholder="500mg" /></Field>
          <Field label="Dosage Form">
            <LookupSelect endpoint="/api/dosage-forms" valueKey="dosage_form_id" labelKey="dosage_form"
              value={edit.dosage_form_id} placeholder="Dosage form…"
              onChange={(v: string) => setEdit({ ...edit, dosage_form_id: v })}
              fields={[{ key: 'dosage_form', label: 'Dosage Form', required: true }, { key: 'description', label: 'Description', full: true }]} />
          </Field>
          <Field label="Unit">
            <LookupSelect endpoint="/api/units" valueKey="unit_id" labelKey="unit_name"
              value={edit.unit_id} placeholder="Unit…"
              onChange={(v: string) => setEdit({ ...edit, unit_id: v })}
              fields={[{ key: 'unit_name', label: 'Unit Name', required: true }, { key: 'description', label: 'Description', full: true }]} />
          </Field>
          <Field label="Purchase Price"><Input type="number" step="any" value={edit.purchase_price ?? ''} onChange={e => setEdit({ ...edit, purchase_price: e.target.value })} /></Field>
          <Field label="Sale Price"><Input type="number" step="any" value={edit.sale_price ?? ''} onChange={e => setEdit({ ...edit, sale_price: e.target.value })} /></Field>
          <Field label="Reorder Level"><Input type="number" value={edit.reorder_level ?? ''} onChange={e => setEdit({ ...edit, reorder_level: e.target.value })} /></Field>
          <Field label="Status">
            <Select value={edit.status || 'A'} onChange={e => setEdit({ ...edit, status: e.target.value })}>
              <option value="A">Active</option><option value="I">Inactive</option>
            </Select>
          </Field>
          <Field label="Description" className="sm:col-span-3"><Input value={edit.description || ''} onChange={e => setEdit({ ...edit, description: e.target.value })} /></Field>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button className="btn-outline" onClick={() => setEdit(null)}>Cancel</button>
          <button className="btn-emerald" onClick={save}>Save</button>
        </div>
        </>)}
      </Modal>
    </div>
  );
}
