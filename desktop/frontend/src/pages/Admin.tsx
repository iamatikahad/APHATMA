import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { get, post, put, del, fmt, BASE, getToken } from '../lib/api';
import MasterPage, { useLookup } from '../components/MasterPage';
import { Card, PageHeader, Table, Th, Td, Input, Select, Field, Modal, Badge, Empty, Spinner, ErrorBox, Tabs } from '../components/ui';
import { Plus, Pencil, Trash2, KeyRound, Building2, ReceiptText, ShieldCheck } from 'lucide-react';
import { useAuth } from '../lib/auth';
import Receipt, { refreshReceiptSettings } from '../components/Receipt';

export default function Admin() {
  const { user } = useAuth();
  const isAdmin = user?.role_name === 'ADMIN';
  const [tab, setTab] = useState(isAdmin ? 'users' : 'security');
  const tabs: any[] = [{ id: 'security', label: 'My Security' }];
  if (isAdmin) tabs.push(
    { id: 'users', label: 'Users' }, { id: 'roles', label: 'Roles & Permissions' },
    { id: 'audit', label: 'Audit Log' }, { id: 'company', label: 'Company Profile' },
    { id: 'invoice', label: 'Invoice Settings' }, { id: 'masters', label: 'Masters' },
  );
  return (
    <div>
      <PageHeader title="Administration" sub={isAdmin ? 'Users, roles, permissions, audit log and company settings' : 'Manage your account security'} />
      <Tabs active={tab} onChange={setTab} tabs={tabs} />
      {tab === 'security' && <SecurityTab />}
      {tab === 'users' && isAdmin && <UsersTab />}
      {tab === 'roles' && isAdmin && <RolesTab />}
      {tab === 'audit' && isAdmin && <AuditTab />}
      {tab === 'company' && isAdmin && <CompanyTab />}
      {tab === 'invoice' && isAdmin && <InvoiceTab />}
      {tab === 'masters' && isAdmin && <MastersTab />}
    </div>
  );
}

// ---------- self-service: change own username / password ----------
function SecurityTab() {
  const { user, setSession } = useAuth();
  const [f, setF] = useState({ current_password: '', new_username: '', confirm_username: '', new_password: '', confirm_password: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  const usernameChanged = f.new_username.trim() && f.new_username.trim().toLowerCase() !== (user?.username || '').toLowerCase();
  const pwChanged = !!f.new_password;
  const save = async () => {
    setErr(''); setMsg('');
    if (usernameChanged && f.new_username.trim() !== f.confirm_username.trim()) return setErr('New usernames do not match');
    if (pwChanged && f.new_password !== f.confirm_password) return setErr('New passwords do not match');
    if (!usernameChanged && !pwChanged) return setErr('Enter a new username and/or new password');
    if (pwChanged && f.new_password.length < 8) return setErr('Password must be at least 8 characters');
    setBusy(true);
    try {
      const r: any = await post('/api/auth/change-credentials', {
        current_password: f.current_password,
        ...(usernameChanged ? { new_username: f.new_username.trim(), confirm_username: f.confirm_username.trim() } : {}),
        ...(pwChanged ? { new_password: f.new_password, confirm_password: f.confirm_password } : {}),
      });
      setSession(r.token, r.refreshToken, r.user);
      setMsg('Credentials updated — all other sessions were signed out.');
      setF({ current_password: '', new_username: '', confirm_username: '', new_password: '', confirm_password: '' });
    } catch (e: any) { setErr(e.message); }
    finally { setBusy(false); }
  };
  return (
    <Card className="max-w-2xl p-5">
      <div className="mb-4 flex items-center gap-2 text-sm font-bold text-navy-900"><ShieldCheck size={17} /> My Account Security</div>
      <div className="mb-4 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
        Signed in as <b>{user?.full_name}</b> ({user?.username} · {user?.role_name})
      </div>
      {err && <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{err}</div>}
      {msg && <div className="mb-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{msg}</div>}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Current Password *" className="col-span-2"><Input type="password" value={f.current_password} onChange={set('current_password')} autoComplete="current-password" /></Field>
        <Field label="New Username"><Input value={f.new_username} onChange={set('new_username')} placeholder={user?.username} /></Field>
        <Field label="Confirm New Username"><Input value={f.confirm_username} onChange={set('confirm_username')} /></Field>
        <Field label="New Password"><Input type="password" value={f.new_password} onChange={set('new_password')} autoComplete="new-password" /></Field>
        <Field label="Confirm New Password"><Input type="password" value={f.confirm_password} onChange={set('confirm_password')} autoComplete="new-password" /></Field>
      </div>
      <p className="mt-2 text-xs text-slate-400">Password policy: min 8 characters with letters and numbers. Changing credentials signs out all other sessions.</p>
      <div className="mt-4 flex justify-end"><button className="btn-emerald" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Update Credentials'}</button></div>
    </Card>
  );
}

function UsersTab() {
  const qc = useQueryClient();
  const [edit, setEdit] = useState<any>(null);
  const [err, setErr] = useState('');
  const { data, isLoading } = useQuery({ queryKey: ['users'], queryFn: () => get('/api/users') });
  const roles = useLookup('/api/roles');
  const branches = useLookup('/api/branches');

  const save = async () => {
    setErr('');
    try {
      const body: any = {};
      ['username', 'full_name', 'email', 'phone', 'role_id', 'branch_id', 'is_active'].forEach(k => { if (edit[k] !== undefined && edit[k] !== '') body[k] = edit[k]; });
      if (edit.password) body.password = edit.password;
      if (edit.user_id) await put(`/api/users/${edit.user_id}`, body); else await post('/api/users', body);
      setEdit(null); qc.invalidateQueries({ queryKey: ['users'] });
    } catch (e: any) { setErr(e.message); }
  };

  return (
    <Card>
      <div className="flex justify-end border-b border-slate-100 p-3">
        <button className="btn-emerald !py-2" onClick={() => setEdit({ is_active: 'Y' })}><Plus size={15} /> Add User</button>
      </div>
      {isLoading ? <Spinner /> : (
        <Table head={<><Th>Username</Th><Th>Name</Th><Th>Role</Th><Th>Branch</Th><Th>Email</Th><Th>Last Login</Th><Th>Status</Th><Th className="w-20"></Th></>}>
          {(data?.rows || []).map((u: any) => (
            <tr key={u.user_id} className="hover:bg-slate-50">
              <Td className="font-medium text-navy-800">{u.username}</Td>
              <Td>{u.full_name}</Td>
              <Td><Badge tone="navy">{u.role_name}</Badge></Td>
              <Td>{u.branch_id}</Td>
              <Td className="text-slate-500">{u.email}</Td>
              <Td className="text-slate-500">{u.last_login ? new Date(u.last_login).toLocaleString('en-GB') : '—'}</Td>
              <Td><Badge tone={u.is_active === 'Y' ? 'green' : 'red'}>{u.is_active === 'Y' ? 'Active' : 'Disabled'}</Badge></Td>
              <Td><button className="btn-ghost !px-2 !py-1 text-navy-600" onClick={() => setEdit({ ...u })}><Pencil size={15} /></button></Td>
            </tr>
          ))}
        </Table>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.user_id ? `Edit User — ${edit.username}` : 'New User'}>
        <ErrorBox msg={err} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Username *"><Input value={edit?.username || ''} onChange={e => setEdit({ ...edit, username: e.target.value })} /></Field>
          <Field label="Full Name *"><Input value={edit?.full_name || ''} onChange={e => setEdit({ ...edit, full_name: e.target.value })} /></Field>
          <Field label={edit?.user_id ? 'New Password (blank = keep)' : 'Password *'}><Input type="password" value={edit?.password || ''} onChange={e => setEdit({ ...edit, password: e.target.value })} /></Field>
          <Field label="Role">
            <Select value={edit?.role_id || ''} onChange={e => setEdit({ ...edit, role_id: e.target.value })}>
              <option value="">—</option>{roles.map((r: any) => <option key={r.role_id} value={r.role_id}>{r.role_name}</option>)}
            </Select>
          </Field>
          <Field label="Branch">
            <Select value={edit?.branch_id || ''} onChange={e => setEdit({ ...edit, branch_id: e.target.value })}>
              <option value="">—</option>{branches.map((b: any) => <option key={b.branch_id} value={b.branch_id}>{b.branch_name}</option>)}
            </Select>
          </Field>
          <Field label="Status">
            <Select value={edit?.is_active || 'Y'} onChange={e => setEdit({ ...edit, is_active: e.target.value })}>
              <option value="Y">Active</option><option value="N">Disabled</option>
            </Select>
          </Field>
          <Field label="Email" className="col-span-2"><Input value={edit?.email || ''} onChange={e => setEdit({ ...edit, email: e.target.value })} /></Field>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn-outline" onClick={() => setEdit(null)}>Cancel</button>
          <button className="btn-emerald" onClick={save}>Save</button>
        </div>
      </Modal>
    </Card>
  );
}

function RolesTab() {
  const roles = useLookup('/api/roles');
  const [sel, setSel] = useState<number | null>(null);
  const { data: perms } = useQuery({ queryKey: ['role-perms', sel], enabled: sel !== null, queryFn: () => get(`/api/roles/${sel}/permissions`) });
  const allPerms = useLookup('/api/permissions');
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const qc = useQueryClient();
  const [msg, setMsg] = useState('');

  React.useEffect(() => {
    if (perms) setChecked(new Set((perms.rows || []).map((p: any) => p.perm_id)));
  }, [perms]);

  const savePerms = async () => {
    try { await put(`/api/roles/${sel}/permissions`, { perm_ids: [...checked] }); setMsg('Permissions saved'); qc.invalidateQueries({ queryKey: ['role-perms'] }); }
    catch (e: any) { setMsg(e.message); }
  };

  const byModule = allPerms.reduce((acc: any, p: any) => { (acc[p.module] = acc[p.module] || []).push(p); return acc; }, {});

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card>
        <div className="border-b border-slate-100 px-4 py-3 text-sm font-bold text-navy-900">Roles</div>
        {roles.map((r: any) => (
          <button key={r.role_id} onClick={() => setSel(r.role_id)}
            className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm hover:bg-slate-50 ${sel === r.role_id ? 'bg-brand-50 font-semibold text-brand-800' : ''}`}>
            {r.role_name}<span className="text-xs text-slate-400">{r.description}</span>
          </button>
        ))}
      </Card>
      <Card className="lg:col-span-2">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <span className="text-sm font-bold text-navy-900">{sel ? `Permissions — ${roles.find((r: any) => r.role_id === sel)?.role_name}` : 'Select a role'}</span>
          {sel && <button className="btn-emerald !py-1.5 !text-xs" onClick={savePerms}>Save Permissions</button>}
        </div>
        {msg && <div className="border-b border-slate-100 bg-brand-50 px-4 py-2 text-xs text-brand-700">{msg}</div>}
        <div className="max-h-[60vh] overflow-y-auto p-4">
          {!sel && <Empty msg="Choose a role on the left" />}
          {sel && Object.entries(byModule).map(([mod, list]: any) => (
            <div key={mod} className="mb-4">
              <div className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">{mod}</div>
              <div className="grid gap-1 sm:grid-cols-2">
                {list.map((p: any) => (
                  <label key={p.perm_id} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-100 px-3 py-2 text-sm hover:bg-slate-50">
                    <input type="checkbox" checked={checked.has(p.perm_id)} onChange={e => {
                      const s = new Set(checked); e.target.checked ? s.add(p.perm_id) : s.delete(p.perm_id); setChecked(s);
                    }} className="h-4 w-4 accent-brand-600" />
                    {p.perm_name}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function AuditTab() {
  const [q, setQ] = useState('');
  const { data, isLoading } = useQuery({ queryKey: ['audit', q], queryFn: () => get(`/api/audit?limit=300${q ? `&q=${encodeURIComponent(q)}` : ''}`) });
  return (
    <Card>
      <div className="border-b border-slate-100 p-3"><Input className="max-w-sm" placeholder="Search action/module/user…" value={q} onChange={e => setQ(e.target.value)} /></div>
      {isLoading ? <Spinner /> : (
        <Table head={<><Th>Time</Th><Th>User</Th><Th>Action</Th><Th>Module</Th><Th>Table</Th><Th>Record</Th><Th>Detail</Th></>}>
          {(data?.rows || []).map((r: any) => (
            <tr key={r.log_id} className="hover:bg-slate-50">
              <Td className="text-xs">{new Date(r.log_date || r.created_date).toLocaleString('en-GB')}</Td>
              <Td>{r.username}</Td>
              <Td><Badge tone={r.action?.includes('FAIL') ? 'red' : 'slate'}>{r.action}</Badge></Td>
              <Td>{r.module}</Td>
              <Td className="font-mono text-xs">{r.table_name}</Td>
              <Td>{r.record_id}</Td>
              <Td className="max-w-56 truncate text-slate-500">{r.details}</Td>
            </tr>
          ))}
          {!(data?.rows || []).length && <tr><td colSpan={7}><Empty /></td></tr>}
        </Table>
      )}
    </Card>
  );
}

function CompanyTab() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['company'], queryFn: () => get('/api/company') });
  const [f, setF] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const cur = f || data?.row || {};
  const save = async () => {
    try { await put('/api/company', f); setMsg('Company settings saved'); qc.invalidateQueries({ queryKey: ['company'] }); setF(null); }
    catch (e: any) { setMsg(e.message); }
  };
  const set = (k: string) => (e: any) => setF({ ...(f || data?.row), [k]: e.target.value });
  return (
    <Card className="max-w-3xl p-5">
      <div className="mb-4 flex items-center gap-2 text-sm font-bold text-navy-900"><Building2 size={17} /> Company Profile & Invoice Settings</div>
      {msg && <div className="mb-3 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">{msg}</div>}
      {!data ? <Spinner /> : (
        <div className="grid grid-cols-2 gap-3">
          <Field label="Company Name"><Input value={cur.company_name || ''} onChange={set('company_name')} /></Field>
          <Field label="Legal Name"><Input value={cur.legal_name || ''} onChange={set('legal_name')} /></Field>
          <Field label="Address" className="col-span-2"><Input value={cur.address || ''} onChange={set('address')} /></Field>
          <Field label="Phone"><Input value={cur.phone || ''} onChange={set('phone')} /></Field>
          <Field label="Email"><Input value={cur.email || ''} onChange={set('email')} /></Field>
          <Field label="Website"><Input value={cur.website || ''} onChange={set('website')} placeholder="www.example.com" /></Field>
          <Field label="Business Reg. No"><Input value={cur.business_reg_no || ''} onChange={set('business_reg_no')} /></Field>
          <Field label="Trade License No"><Input value={cur.trade_license_no || ''} onChange={set('trade_license_no')} /></Field>
          <Field label="Tax / VAT Reg. No (TIN)"><Input value={cur.tax_id || ''} onChange={set('tax_id')} /></Field>
          <Field label="Country"><Input value={cur.country || ''} onChange={set('country')} /></Field>
          <Field label="Time Zone"><Input value={cur.time_zone || ''} onChange={set('time_zone')} placeholder="Asia/Dhaka" /></Field>
          <Field label="Currency Code"><Input value={cur.currency_code || ''} onChange={set('currency_code')} placeholder="BDT" maxLength={3} /></Field>
          <Field label="Currency Symbol"><Input value={cur.currency_symbol || ''} onChange={set('currency_symbol')} placeholder="৳" maxLength={5} /></Field>
          <Field label="Invoice Prefix"><Input value={cur.invoice_prefix || ''} onChange={set('invoice_prefix')} /></Field>
          <Field label="Purchase Prefix"><Input value={cur.purchase_prefix || ''} onChange={set('purchase_prefix')} /></Field>
          <Field label="Return Prefix"><Input value={cur.return_prefix || ''} onChange={set('return_prefix')} /></Field>
          <Field label="Near Expiry Days (alert)"><Input type="number" min={0} value={cur.near_expiry_days ?? ''} onChange={set('near_expiry_days')} /></Field>
          <Field label="Low Stock Alert Qty"><Input type="number" min={0} value={cur.low_stock_default ?? ''} onChange={set('low_stock_default')} /></Field>
          <Field label="Receipt Footer Message" className="col-span-2"><Input value={cur.footer_message || ''} onChange={set('footer_message')} placeholder="Thank you! Get well soon." /></Field>
        </div>
      )}
      <LogoBox />
      <div className="mt-4 flex justify-end"><button className="btn-emerald" onClick={save}>Save Settings</button></div>
    </Card>
  );
}

function LogoBox() {
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [logoUrl, setLogoUrl] = useState('');
  const loadLogo = async () => {
    try {
      const r = await fetch(`${BASE}/api/company/logo`, { headers: { Authorization: `Bearer ${getToken()}` } });
      if (r.ok) { const b = await r.blob(); setLogoUrl(URL.createObjectURL(b)); return true; }
    } catch {}
    setLogoUrl(''); return false;
  };
  React.useEffect(() => { loadLogo(); }, []);
  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    if (file.size > 1024 * 1024) { setMsg('Logo must be under 1MB'); return; }
    setBusy(true); setMsg('');
    try {
      const b64 = await new Promise<string>((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.onerror = rej; fr.readAsDataURL(file); });
      await post('/api/company/logo', { logo_base64: b64, logo_mime_type: file.type });
      setMsg('Logo uploaded — it will appear on printed receipts');
      await loadLogo();
    } catch (err: any) { setMsg(err.message); }
    finally { setBusy(false); }
  };
  const remove = async () => {
    try { await del('/api/company/logo'); setLogoUrl(''); setMsg('Logo removed'); }
    catch (e: any) { setMsg(e.message); }
  };
  return (
    <div className="col-span-2 mt-3 flex items-center gap-3 rounded-lg border border-slate-200 p-3">
      {logoUrl ? <img src={logoUrl} className="h-12 w-12 rounded object-contain" alt="logo" /> : <div className="flex h-12 w-12 items-center justify-center rounded bg-slate-100 text-slate-400"><Building2 size={20} /></div>}
      <div className="flex-1">
        <div className="text-sm font-semibold text-slate-700">Receipt Logo</div>
        <div className="text-xs text-slate-400">Shown at the top-left of printed 80mm receipts. PNG/JPG under 1MB.</div>
        {msg && <div className="mt-1 text-xs text-brand-700">{msg}</div>}
      </div>
      <label className={`btn-outline cursor-pointer ${busy ? 'opacity-50' : ''}`}>{busy ? 'Uploading…' : 'Upload'}<input type="file" accept="image/*" className="hidden" onChange={upload} /></label>
      {logoUrl && <button className="btn-ghost text-red-500" onClick={remove}>Remove</button>}
    </div>
  );
}

// ---------- invoice / receipt settings with live preview ----------
const PREVIEW_HEADER: any = {
  inv_no: 'INV-2026-000001', sale_date: new Date().toISOString(),
  customer_name: 'Sample Customer', cust_phone: '01700000000',
  cashier_name: 'System Administrator', company_name: 'A Pharma ERP',
  company_address: '123 Pharmacy Street, Dhaka', company_phone: '+880-2-0000000',
  company_email: 'info@apharma.com', company_website: 'www.apharma.com',
  company_tax_id: 'TIN-000000000', branch_name: 'Main Branch',
  subtotal: 570, discount_amt: 20, net_amount: 550, paid_amount: 550, change_amount: 0, due_amount: 0,
};
const PREVIEW_LINES = [
  { sal_dtl_id: 1, med_name: 'Napa Extend 650mg Tablet', med_code: 'MED-001', qty: 2, rate: 150, amount: 300 },
  { sal_dtl_id: 2, med_name: 'Seclo 20mg Capsule (Very Long Medicine Name For Testing Layout)', med_code: 'MED-002', qty: 1, rate: 270, amount: 270 },
];
const PREVIEW_PAYMENTS = [{ method: 'CASH', amount: 550 }];

function InvoiceTab() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['invoice-settings'], queryFn: () => get('/api/invoice-settings') });
  const { data: company } = useQuery({ queryKey: ['company'], queryFn: () => get('/api/company') });
  const [f, setF] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const cur = f || data?.row || {};
  const set = (k: string) => (e: any) => setF({ ...(f || data?.row || {}), [k]: e.target.type === 'checkbox' ? (e.target.checked ? 'Y' : 'N') : e.target.value });
  const save = async () => {
    try {
      await put('/api/invoice-settings', f);
      refreshReceiptSettings();
      qc.invalidateQueries({ queryKey: ['invoice-settings'] });
      setMsg('Invoice settings saved — new receipts use them immediately'); setF(null);
    } catch (e: any) { setMsg(e.message); }
  };
  const Tog = ({ k, label }: any) => (
    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
      <input type="checkbox" checked={cur[k] === 'Y'} onChange={set(k)} className="h-4 w-4 accent-emerald-600" /> {label}
    </label>
  );
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="p-5">
        <div className="mb-4 flex items-center gap-2 text-sm font-bold text-navy-900"><ReceiptText size={17} /> Receipt / Invoice Settings</div>
        {msg && <div className="mb-3 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">{msg}</div>}
        {!data ? <Spinner /> : (
          <div className="space-y-4">
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">Show on receipt</div>
              <div className="grid grid-cols-2 gap-2">
                <Tog k="show_logo" label="Company Logo" />
                <Tog k="show_customer" label="Customer Info" />
                <Tog k="show_customer_phone" label="Customer Phone" />
                <Tog k="show_branch" label="Branch Name" />
                <Tog k="show_tax" label="Tax / VAT ID" />
                <Tog k="show_discount" label="Discount Row" />
                <Tog k="show_payment_method" label="Payment Method" />
                <Tog k="show_paid" label="Paid Amount" />
                <Tog k="show_change" label="Change Amount" />
                <Tog k="show_due" label="Due Amount" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Paper Size">
                <Select value={cur.paper_size || '80mm'} onChange={set('paper_size')}>
                  <option value="80mm">80mm Thermal</option><option value="58mm">58mm Thermal</option><option value="A4">A4 / Plain</option>
                </Select>
              </Field>
              <Field label="Font Size">
                <Select value={cur.font_size || 'normal'} onChange={set('font_size')}>
                  <option value="small">Small</option><option value="normal">Normal</option><option value="large">Large</option>
                </Select>
              </Field>
              <Field label="Print Margin">
                <Select value={cur.print_margin || '1.5mm'} onChange={set('print_margin')}>
                  <option value="1mm">1mm</option><option value="1.5mm">1.5mm</option><option value="2mm">2mm</option><option value="3mm">3mm</option>
                </Select>
              </Field>
            </div>
            <Field label="Custom Terms & Conditions (one per line — blank = default Bengali terms)">
              <textarea className="input min-h-28 font-mono text-xs" value={cur.terms_text || ''} onChange={set('terms_text')} placeholder="ঔষধ বিক্রয়ের শর্তাবলী..." />
            </Field>
          </div>
        )}
        <div className="mt-4 flex justify-end"><button className="btn-emerald" onClick={save} disabled={!f}>Save Invoice Settings</button></div>
      </Card>
      <Card className="p-5">
        <div className="mb-3 text-sm font-bold text-navy-900">Live Preview</div>
        <div className="max-h-[70vh] overflow-auto rounded-lg bg-slate-100 p-4">
          <Receipt
            settings={{ ...cur, company_name: company?.row?.company_name || cur.company_name }}
            header={{ ...PREVIEW_HEADER,
              company_name: company?.row?.company_name || PREVIEW_HEADER.company_name,
              company_address: company?.row?.address || PREVIEW_HEADER.company_address,
              company_phone: company?.row?.phone || PREVIEW_HEADER.company_phone,
              company_email: company?.row?.email || PREVIEW_HEADER.company_email,
              company_website: company?.row?.website || PREVIEW_HEADER.company_website,
              company_tax_id: company?.row?.tax_id || PREVIEW_HEADER.company_tax_id,
            }}
            lines={PREVIEW_LINES} payments={PREVIEW_PAYMENTS}
          />
        </div>
        <p className="mt-2 text-xs text-slate-400">Preview uses sample data — real invoices pull live company & invoice data. Historical invoices are unaffected by design changes.</p>
      </Card>
    </div>
  );
}

function MastersTab() {
  const [sel, setSel] = useState('categories');
  const groups: Record<string, { label: string; cols: any[] }> = {
    categories: { label: 'Medicine Categories', cols: [
      { key: 'category_id', pk: true }, { key: 'category_name', label: 'Name' }, { key: 'description', label: 'Description', full: true }, { key: 'status', label: 'Status', type: 'badge' }] },
    generics: { label: 'Generic Names', cols: [
      { key: 'generic_id', pk: true }, { key: 'generic_name', label: 'Generic Name' }, { key: 'description', label: 'Description', full: true }, { key: 'status', label: 'Status', type: 'badge' }] },
    'payment-methods': { label: 'Payment Methods', cols: [
      { key: 'method_id', pk: true }, { key: 'method_code', label: 'Code' }, { key: 'method_name', label: 'Name' }, { key: 'gl_sub_type', label: 'GL Sub-Type' }, { key: 'is_active', label: 'Active', type: 'badge' }, { key: 'sort_order', label: 'Sort', type: 'number' }] },
    reasons: { label: 'Return / Adjustment Reasons', cols: [
      { key: 'reason_id', pk: true }, { key: 'reason_type', label: 'Type', type: 'select', options: [{ value: 'RETURN', label: 'Return' }, { value: 'ADJUST', label: 'Stock Adjustment' }, { value: 'EXPENSE', label: 'Expense' }] }, { key: 'reason_name', label: 'Reason' }, { key: 'status', label: 'Status', type: 'badge' }] },
    manufacturers: { label: 'Manufacturers', cols: [
      { key: 'manufacturer_id', pk: true }, { key: 'manufacturer_name', label: 'Name' }, { key: 'contact_person', label: 'Contact' }, { key: 'phone', label: 'Phone' }, { key: 'email', label: 'Email' }, { key: 'status', label: 'Status', type: 'badge' }] },
    'dosage-forms': { label: 'Dosage Forms', cols: [
      { key: 'dosage_form_id', pk: true }, { key: 'dosage_form', label: 'Form' }, { key: 'description', label: 'Description' }] },
    units: { label: 'Units', cols: [
      { key: 'unit_id', pk: true }, { key: 'unit_name', label: 'Unit' }, { key: 'description', label: 'Description' }] },
    branches: { label: 'Branches', cols: [
      { key: 'branch_id', pk: true }, { key: 'branch_code', label: 'Code' }, { key: 'branch_name', label: 'Name' }, { key: 'address', label: 'Address' }, { key: 'phone', label: 'Phone' }, { key: 'is_head', label: 'Head', type: 'badge' }, { key: 'status', label: 'Status', type: 'badge' }] },
    warehouses: { label: 'Warehouses', cols: [
      { key: 'warehouse_id', pk: true }, { key: 'warehouse_code', label: 'Code' }, { key: 'warehouse_name', label: 'Name' }, { key: 'branch_id', label: 'Branch ID' }, { key: 'is_default', label: 'Default', type: 'badge' }, { key: 'status', label: 'Status', type: 'badge' }] },
    'expense-categories': { label: 'Expense Categories', cols: [
      { key: 'exp_cat_id', pk: true }, { key: 'cat_name', label: 'Name' }, { key: 'gl_account_id', label: 'GL Account', type: 'number' }, { key: 'status', label: 'Status', type: 'badge' }] },
  };
  const endpoint = '/' + sel;
  const g = groups[sel];
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        {Object.entries(groups).map(([k, v]) => (
          <button key={k} onClick={() => setSel(k)} className={`rounded-lg px-3 py-1.5 text-sm font-medium ${sel === k ? 'bg-navy-700 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>{v.label}</button>
        ))}
      </div>
      <MasterPage endpoint={endpoint} title={g.label} cols={g.cols} initial={{}} />
    </div>
  );
}
