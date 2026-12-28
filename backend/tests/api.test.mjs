// A Pharma ERP — automated API acceptance tests.
// Run: node tests/api.test.mjs   (backend must be running on :3000)
const BASE = process.env.API_URL || 'http://localhost:3000';
let passed = 0, failed = 0;
const results = [];

function ok(name, cond, extra = '') {
  if (cond) { passed++; results.push(`  PASS  ${name}`); }
  else { failed++; results.push(`  FAIL  ${name} ${extra}`); }
  console.log(results[results.length - 1]);
}
async function call(method, path, body, token) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

const stamp = Date.now();
let token, refreshToken, branchId;

// ---------- auth ----------
{
  const bad = await call('POST', '/api/auth/login', { username: 'admin', password: 'wrong' });
  ok('login rejects bad password', bad.status === 401);
  const r = await call('POST', '/api/auth/login', { username: 'admin', password: 'admin123' });
  ok('admin login', r.status === 200 && !!r.data.token);
  token = r.data.token; refreshToken = r.data.refreshToken;
  const me = await call('GET', '/api/auth/me', null, token); branchId = me.data?.user?.branch_id;
  ok('auth/me returns admin', me.data?.user?.role_name === 'ADMIN');
  const rf = await call('POST', '/api/auth/refresh', { refreshToken });
  ok('refresh token rotates', rf.status === 200 && !!rf.data.refreshToken);
  const reuse = await call('POST', '/api/auth/refresh', { refreshToken });
  ok('old refresh token rejected (rotation)', reuse.status === 401);
  token = rf.data.token; refreshToken = rf.data.refreshToken;
  const noauth = await call('GET', '/api/medicines');
  ok('unauthenticated request rejected', noauth.status === 401);
}

// ---------- masters: dynamic add-new ----------
let mfrId, catId, genId, unitId, dfId, medId;
{
  const m = await call('POST', '/api/manufacturers', { manufacturer_name: `TestMfr-${stamp}` }, token);
  ok('create manufacturer', m.status === 200 && !!m.data.id); mfrId = m.data.id;
  const dup = await call('POST', '/api/manufacturers', { manufacturer_name: `TestMfr-${stamp}` }, token);
  ok('duplicate manufacturer blocked', dup.status === 409);
  const c = await call('POST', '/api/categories', { category_name: `TestCat-${stamp}` }, token);
  ok('create category', c.status === 200 && !!c.data.id); catId = c.data.id;
  const g = await call('POST', '/api/generics', { generic_name: `TestGen-${stamp}` }, token);
  ok('create generic', g.status === 200 && !!g.data.id); genId = g.data.id;
  const u = await call('POST', '/api/units', { unit_name: `TestUnit-${stamp}` }, token);
  ok('create unit', u.status === 200 && !!u.data.id); unitId = u.data.id;
  const d = await call('POST', '/api/dosage-forms', { dosage_form: `TestForm-${stamp}` }, token);
  ok('create dosage form', d.status === 200 && !!d.data.id); dfId = d.data.id;
  const pm = await call('POST', '/api/payment-methods', { method_code: `T${stamp % 100000}`, method_name: `TestPay-${stamp}`, is_active: 'Y', sort_order: 99 }, token);
  ok('create payment method', pm.status === 200 && !!pm.data.id);
  const rs = await call('POST', '/api/reasons', { reason_type: 'RETURN', reason_name: `TestReason-${stamp}` }, token);
  ok('create return reason', rs.status === 200 && !!rs.data.id);
}

// ---------- medicine CRUD + validation ----------
{
  const bad = await call('POST', '/api/medicines', { med_name: '', med_code: 'X' }, token);
  ok('medicine requires name+code', bad.status === 400);
  const neg = await call('POST', '/api/medicines', { med_name: `Neg-${stamp}`, med_code: `NEG${stamp}`, purchase_price: -5 }, token);
  ok('negative price rejected', neg.status === 400);
  const m = await call('POST', '/api/medicines', {
    med_code: `MED${stamp}`, med_name: `TestMed-${stamp}`, barcode: `BC${stamp}`,
    generic_id: genId, manufacturer_id: mfrId, category_id: catId,
    dosage_form_id: dfId, unit_id: unitId, strength: '500mg',
    purchase_price: 10, sale_price: 15, reorder_level: 5, status: 'A',
  }, token);
  ok('create medicine', m.status === 200 && !!m.data.id); medId = m.data.id;
  const dupCode = await call('POST', '/api/medicines', { med_name: 'Other', med_code: `MED${stamp}` }, token);
  ok('duplicate med_code rejected', dupCode.status === 409 || dupCode.status === 400);
  const dupName = await call('POST', '/api/medicines', { med_name: `TestMed-${stamp}`, med_code: `MEDX${stamp}`, manufacturer_id: mfrId, category_id: catId, strength: '500mg', dosage_form_id: dfId }, token);
  ok('duplicate name+strength+mfr rejected', dupName.status === 409);
  const list = await call('GET', `/api/medicines?q=TestMed-${stamp}`, null, token);
  ok('medicine search finds it', (list.data.rows || []).some(r => r.med_id === medId));
}

// ---------- party ----------
let custId, suppId;
{
  const c = await call('POST', '/api/customers', { customer_name: `TestCust-${stamp}`, phone: '01700000000' }, token);
  ok('create customer', c.status === 200 && !!c.data.id); custId = c.data.id;
  const s = await call('POST', '/api/suppliers', { supplier_name: `TestSupp-${stamp}` }, token);
  ok('create supplier', s.status === 200 && !!s.data.id); suppId = s.data.id;
  const d = await call('DELETE', `/api/customers/${custId}`, null, token);
  ok('customer delete deactivates (soft)', d.data?.deactivated === true);
  await call('PUT', `/api/customers/${custId}`, { status: 'A' }, token); // reactivate for sale
}

// ---------- purchase -> stock ----------
let purId, batchId;
{
  const wh = await call('GET', '/api/warehouses?limit=10', null, token);
  const wid = wh.data.rows[0].warehouse_id;
  const p = await call('POST', '/api/purchases', {
    supplier_id: suppId, warehouse_id: wid,
    items: [{ med_id: medId, batch_no: `B${stamp}`, expiry_date: '2028-12-31', qty: 100, rate: 10, discount: 0, tax: 0 }],
  }, token);
  ok('create purchase (draft)', p.status === 200 && !!p.data.pur_id); purId = p.data.pur_id;
  const conf = await call('POST', `/api/purchases/${purId}/confirm`, { payments: [{ method: 'CASH', amount: 1000 }] }, token);
  ok('confirm purchase', conf.status === 200);
  const st = await call('GET', `/api/medicines/${medId}/stock`, null, token);
  const b = (st.data.rows || [])[0];
  ok('batch received qty 100', Number(b?.qty_on_hand) === 100, JSON.stringify(st.data.rows));
  batchId = b?.batch_id;
}

// ---------- POS sale: percent + fixed discount, change, partial ----------
let salId;
{
  const wh = await call('GET', '/api/warehouses?limit=10', null, token);
  const wid = wh.data.rows[0].warehouse_id;
  // 10% discount: 15*4=60 -> disc 6 -> net 54; pay 100 -> change 46
  const s = await call('POST', '/api/sales', {
    branch_id: branchId, warehouse_id: wid, customer_id: custId,
    discount_type: 'PERCENT', discount_value: 10,
    items: [{ med_id: medId, qty: 4, rate: 15 }],
    payments: [{ method: 'CASH', amount: 100 }],
  }, token);
  ok('POS sale posted', s.status === 200 && !!s.data.invoice, JSON.stringify(s.data));
  const inv = s.data.invoice;
  const d = await call('GET', `/api/invoices/${inv}`, null, token);
  salId = d.data.header.sal_id;
  const h = d.data.header;
  ok('invoice math: net 54', Number(h.net_amount) === 54, `net=${h.net_amount}`);
  ok('invoice math: change 46', Number(h.change_amount) === 46, `chg=${h.change_amount}`);
  ok('invoice math: due 0', Number(h.due_amount) === 0);
  const st = await call('GET', `/api/medicines/${medId}/stock`, null, token);
  ok('stock deducted to 96', Number((st.data.rows || []).find(r => r.batch_id === batchId)?.qty_on_hand) === 96);

  // fixed discount sale with partial payment -> due
  const s2 = await call('POST', '/api/sales', {
    branch_id: branchId, warehouse_id: wid,
    discount_type: 'FIXED', discount_value: 5,
    items: [{ med_id: medId, qty: 2, rate: 15 }],
    payments: [{ method: 'CARD', amount: 20 }],
  }, token);
  ok('fixed-discount partial sale', s2.status === 200);
  const inv2 = s2.data.invoice;
  const d2 = await call('GET', `/api/invoices/${inv2}`, null, token);
  const h2 = d2.data.header;
  ok('fixed discount net 25', Number(h2.net_amount) === 25, `net=${h2.net_amount}`);
  ok('partial payment due 5', Number(h2.due_amount) === 5, `due=${h2.due_amount}`);
  ok('change not recorded as revenue', Number(h2.change_amount) === 0 && Number(h2.paid_amount) === 20);
}

// ---------- sales return ----------
{
  const det = await call('GET', `/api/sales/${salId}`, null, token);
  const line = det.data.lines[0];
  const ret = await call('POST', `/api/sales/${salId}/return`, {
    items: [{ sal_dtl_id: line.sal_dtl_id, qty: 1 }], reason: 'Damaged', refund_method: 'CREDIT',
  }, token);
  ok('sales return posted', ret.status === 200 && !!ret.data.return_id);
  const over = await call('POST', `/api/sales/${salId}/return`, {
    items: [{ sal_dtl_id: line.sal_dtl_id, qty: 999 }], reason: 'x', refund_method: 'CASH',
  }, token);
  ok('over-return rejected', over.status === 400);
  const st = await call('GET', `/api/medicines/${medId}/stock`, null, token);
  ok('return restores stock', Number((st.data.rows || []).find(r => r.batch_id === batchId)?.qty_on_hand) === 95);
}

// ---------- purchase return ----------
{
  const det = await call('GET', `/api/purchases/${purId}`, null, token);
  const line = det.data.lines[0];
  const pr = await call('POST', `/api/purchases/${purId}/return`, {
    items: [{ pur_dtl_id: line.pur_dtl_id, qty: 10 }], reason: 'Expired stock', refund_method: 'CREDIT',
  }, token);
  ok('purchase return posted', pr.status === 200 && !!pr.data.return_id, JSON.stringify(pr.data));
  const st = await call('GET', `/api/medicines/${medId}/stock`, null, token);
  ok('purchase return reduces stock', Number((st.data.rows || []).find(r => r.batch_id === batchId)?.qty_on_hand) === 85);
}

// ---------- finance ----------
{
  const tb = await call('GET', '/api/finance/trial-balance', null, token);
  const rows = tb.data.rows || tb.data.accounts || [];
  const dr = (rows || []).reduce((s, r) => s + Number(r.dr || 0), 0);
  const cr = (rows || []).reduce((s, r) => s + Number(r.cr || 0), 0);
  ok('trial balance endpoint', tb.status === 200);
  const pnl = await call('GET', '/api/finance/profit-loss', null, token);
  ok('P&L endpoint', pnl.status === 200);
  const bs = await call('GET', '/api/finance/balance-sheet', null, token);
  ok('balance sheet endpoint', bs.status === 200);
}

// ---------- reports ----------
{
  const r = await call('GET', '/api/reports/daily-sales', null, token);
  ok('daily sales report', r.status === 200);
  const csv = await call('GET', '/api/reports/daily-sales?format=csv', null, token);
  ok('CSV export', csv.status === 200);
}

// ---------- admin ----------
{
  const u = await call('GET', '/api/users', null, token);
  ok('users list', u.status === 200 && (u.data.rows || []).length > 0);
  const audit = await call('GET', '/api/audit?limit=10', null, token);
  ok('audit log', audit.status === 200);
}

// ---------- cleanup test masters (soft delete) ----------
{
  await call('DELETE', `/api/manufacturers/${mfrId}`, null, token);
  await call('DELETE', `/api/categories/${catId}`, null, token);
  await call('DELETE', `/api/units/${unitId}`, null, token);
  await call('DELETE', `/api/dosage-forms/${dfId}`, null, token);
  // med referenced -> stays (status I ok)
  await call('DELETE', `/api/medicines/${medId}`, null, token);
}

console.log(results.join('\n'));
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
