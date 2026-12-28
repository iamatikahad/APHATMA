// Accounting scenario tests — runs against live API + Oracle.
// Covers the required financial test scenarios end-to-end.
const BASE = 'http://localhost:3000';
let token = '';
const H = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${token}` });
async function api(method, path, body) {
  const r = await fetch(BASE + path, { method, headers: H(), body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  return { status: r.status, ...j };
}
const get = p => api('GET', p);
const post = (p, b) => api('POST', p, b);
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); };

const WH = 3, BR = 3; // Main Store / Main Branch

async function main() {
  const login = await post('/api/auth/login', { username: 'admin', password: 'admin123' });
  token = login.token;
  if (!token) { console.log('LOGIN FAILED', login); process.exit(1); }

  // ---------- masters (unique per run for idempotency) ----------
  const run = Date.now().toString(36);
  const med1 = (await post('/api/medicines', { med_code: `TST-ACC-1-${run}`, med_name: `Acctest Pan 500 ${run}`, purchase_price: 10, sale_price: 15 })).id;
  const med2 = (await post('/api/medicines', { med_code: `TST-ACC-2-${run}`, med_name: `Acctest Amox 250 ${run}`, purchase_price: 20, sale_price: 30 })).id;
  const cust = (await post('/api/customers', { customer_name: `Acctest Customer ${run}`, phone: `017${run.slice(-8)}` })).id;
  const supp = (await post('/api/suppliers', { supplier_name: `Acctest Supp ${run}` })).id;
  check('masters created', !!(med1 && med2 && cust), `med1=${med1} med2=${med2} cust=${cust}`);

  // ---------- S1: purchase & sell ALL stock ----------
  let p = await post('/api/purchases', { supplier_id: supp, warehouse_id: WH, pur_date: '2026-12-01',
    items: [{ med_id: med1, batch_no: 'B1', expiry_date: '2027-12-01', qty: 10, rate: 10 }] });
  await post(`/api/purchases/${p.pur_id}/confirm`, { payments: [{ method: 'CASH', amount: 100 }] });
  let s = await post('/api/sales', { branch_id: BR, warehouse_id: WH, customer_id: cust,
    items: [{ med_id: med1, qty: 10, rate: 15 }], payments: [{ method: 'CASH', amount: 150 }] });
  const stock1 = await get(`/api/inventory/stock?q=${encodeURIComponent('Acctest Pan')}`);
  const qty1 = (stock1.rows || []).filter(r => r.med_id === med1).reduce((a, r) => a + Number(r.qty_on_hand || 0), 0);
  check('S1 purchase+sell all stock', qty1 === 0, `remaining qty=${qty1}`);

  // ---------- S2: purchase & retain partial stock ----------
  p = await post('/api/purchases', { supplier_id: supp, warehouse_id: WH, pur_date: '2026-12-02',
    items: [{ med_id: med2, batch_no: 'B2', expiry_date: '2027-12-01', qty: 20, rate: 20 }] });
  await post(`/api/purchases/${p.pur_id}/confirm`, { payments: [{ method: 'BANK', amount: 400 }] });
  s = await post('/api/sales', { branch_id: BR, warehouse_id: WH, customer_id: cust,
    items: [{ med_id: med2, qty: 8, rate: 30 }], payments: [{ method: 'CASH', amount: 240 }] });
  const stock2 = await get(`/api/inventory/stock?q=${encodeURIComponent('Acctest Amox')}`);
  const qty2 = (stock2.rows || []).filter(r => r.med_id === med2).reduce((a, r) => a + Number(r.qty_on_hand || 0), 0);
  const val = await get('/api/inventory/valuation');
  check('S2 partial stock retained', qty2 === 12, `remaining qty=${qty2}`);

  // ---------- S3: percentage discount sale ----------
  s = await post('/api/sales', { branch_id: BR, warehouse_id: WH, customer_id: cust,
    discount_type: 'PERCENT', discount_value: 10,
    items: [{ med_id: med2, qty: 2, rate: 30 }], payments: [{ method: 'CASH', amount: 54 }] });
  const s3 = await get(`/api/sales/${s.sal_id || (await get('/api/sales?limit=1')).rows[0].sal_id}`);
  check('S3 percent discount sale', s.ok === true || s.invoice, JSON.stringify(s).slice(0, 120));

  // ---------- S4: fixed discount sale ----------
  s = await post('/api/sales', { branch_id: BR, warehouse_id: WH, customer_id: cust,
    discount_type: 'FIXED', discount_value: 5,
    items: [{ med_id: med2, qty: 1, rate: 30 }], payments: [{ method: 'CARD', amount: 25 }] });
  check('S4 fixed discount sale', !!(s.ok || s.invoice), JSON.stringify(s).slice(0, 120));

  // ---------- S5: partial customer payment ----------
  s = await post('/api/sales', { branch_id: BR, warehouse_id: WH, customer_id: cust,
    items: [{ med_id: med2, qty: 1, rate: 30 }], payments: [{ method: 'CASH', amount: 20 }] });
  const inv5 = await get(`/api/sales/${s.sal_id || (await get('/api/sales?limit=1')).rows[0].sal_id}`);
  const due5 = Number(inv5.header?.due_amount ?? inv5.row?.due_amount ?? -1);
  check('S5 partial payment leaves due', due5 === 10, `due=${due5}`);

  // ---------- S6: supplier credit purchase ----------
  p = await post('/api/purchases', { supplier_id: supp, warehouse_id: WH, pur_date: '2026-12-03',
    items: [{ med_id: med1, batch_no: 'B3', expiry_date: '2027-06-01', qty: 5, rate: 10 }] });
  await post(`/api/purchases/${p.pur_id}/confirm`, { payments: [] });
  const p6 = await get(`/api/purchases/${p.pur_id}`);
  const due6 = Number(p6.header?.due_amount ?? p6.row?.due_amount ?? -1);
  check('S6 supplier credit purchase', due6 === 50, `due=${due6}`);

  // ---------- S7: salary accrue then pay ----------
  const emp = (await post('/api/hr/employees', { emp_name: 'Acctest Emp', basic_salary: 20000 })).id;
  const sal1 = await post('/api/hr/salary', { emp_id: emp, salary_month: '2026-12', gross_amount: 20000, deduction: 1000, pay_now: false });
  const sal2 = await post('/api/hr/salary', { emp_id: emp, salary_month: '2027-01', gross_amount: 20000, deduction: 0, pay_now: true, payment_method: 'BANK' });
  check('S7 salary accrue+pay', sal1.status === 'ACCRUED' && sal2.status === 'PAID', `${sal1.status}/${sal2.status}`);

  // ---------- S8: sales return (use the most recent sale) ----------
  const retSales = await get('/api/sales?limit=1');
  const saleForReturn = retSales.rows[0];
  const det = await get(`/api/sales/${saleForReturn.sal_id}`);
  const dtl = (det.details || det.lines || [])[0];
  const sr = await post(`/api/sales/${saleForReturn.sal_id}/return`, { items: [{ sal_dtl_id: dtl.sal_dtl_id, qty: 1 }], refund_method: 'CASH', reason: 'test return' });
  check('S8 sales return', sr.ok === true, `ret=${sr.return_id} err=${sr.error || ''}`);

  // ---------- S9: purchase return ----------
  const pdet = await get(`/api/purchases/${p.pur_id}`);
  const pr = await post(`/api/purchases/${p.pur_id}/return`, { items: [{ pur_dtl_id: pdet.lines[0].pur_dtl_id, qty: 1 }], refund_method: 'CASH', reason: 'test' });
  check('S9 purchase return', pr.ok === true, `ret=${pr.return_id} err=${pr.error || ''}`);

  // ---------- S10: expired stock write-off ----------
  // create batch with past expiry via purchase, then EXPIRED adjustment
  p = await post('/api/purchases', { supplier_id: supp, warehouse_id: WH, pur_date: '2026-12-04',
    items: [{ med_id: med1, batch_no: 'EXP1', expiry_date: '2026-01-01', qty: 3, rate: 10 }] });
  await post(`/api/purchases/${p.pur_id}/confirm`, { payments: [{ method: 'CASH', amount: 30 }] });
  const bdet = await get(`/api/purchases/${p.pur_id}`);
  const pdtl = (bdet.details || bdet.lines || [])[0];
  const batch = await get(`/api/inventory/stock?q=${encodeURIComponent('Acctest Pan')}`);
  const expBatch = (batch.rows || []).find(r => r.med_id === med1 && r.batch_no === 'EXP1' && Number(r.qty_on_hand) > 0);
  const adj = await post('/api/adjustments', { warehouse_id: WH, adj_type: 'EXPIRED', reason: 'expired write-off',
    items: [{ med_id: med1, batch_id: expBatch.batch_id, qty: 3, rate: 10 }] });
  check('S10 expired stock write-off', adj.ok === true, `adj=${adj.adj_id} err=${adj.error || ''}`);

  // ---------- S11: damaged stock adjustment ----------
  const live2 = await get(`/api/inventory/stock?q=${encodeURIComponent('Acctest Amox')}`);
  const liveBatch = (live2.rows || []).filter(r => r.med_id === med2 && Number(r.qty_on_hand) > 0)[0];
  const adj2 = await post('/api/adjustments', { warehouse_id: WH, adj_type: 'DAMAGED', reason: 'damaged goods',
    items: [{ med_id: med2, batch_id: liveBatch.batch_id, qty: 1, rate: 20 }] });
  check('S11 damaged stock adjustment', adj2.ok === true, `adj=${adj2.adj_id} err=${adj2.error || ''}`);

  // ---------- S12/13: capital & drawings ----------
  const cap = await post('/api/finance/capital', { type: 'CAPITAL', amount: 50000, payment_method: 'BANK', date: '2026-12-10' });
  const drw = await post('/api/finance/capital', { type: 'DRAWING', amount: 2000, payment_method: 'CASH', date: '2026-12-11' });
  check('S12/S13 capital & drawings', cap.ok && drw.ok, `cap=${cap.je_id} drw=${drw.je_id}`);

  // ---------- S14/15: bank transfer & split tender ----------
  s = await post('/api/sales', { branch_id: BR, warehouse_id: WH, customer_id: cust,
    items: [{ med_id: med2, qty: 1, rate: 30 }], payments: [{ method: 'BANK', amount: 30 }] });
  const split = await post('/api/sales', { branch_id: BR, warehouse_id: WH, customer_id: cust,
    items: [{ med_id: med1, qty: 1, rate: 15 }], payments: [{ method: 'CASH', amount: 10 }, { method: 'MOBILE', amount: 5 }] });
  check('S14/S15 bank transfer & split tender', !!(s.ok || s.invoice) && !!(split.ok || split.invoice), `bank=${s.invoice || s.sal_id} split=${split.invoice || split.sal_id}`);

  // ---------- S16: closed-FY protection ----------
  // create a closed FY covering a test date, try posting into it
  const fy = await post('/api/finance/fiscal-years', { fy_code: '1999-00', start_date: '1999-01-01', end_date: '1999-12-31' });
  await post(`/api/finance/fiscal-years/${fy.id}/close`, {});
  const blocked = await post('/api/finance/journal', { je_date: '1999-06-01', narration: 'should fail',
    lines: [{ account_id: 6, dr: 10, cr: 0 }, { account_id: 14, dr: 0, cr: 10 }] });
  check('S16 closed FY blocks posting', !blocked.ok && /CLOSED/i.test(blocked.error || ''), blocked.error || '');

  // ---------- reconciliation & reports ----------
  const rec = await get('/api/finance/reconcile');
  const fails = (rec.checks || []).filter(c => c.status === 'FAIL');
  check('Reconciliation: no FAIL checks', fails.length === 0, fails.map(f => f.check).join('; ') || `${rec.summary.pass} pass / ${rec.summary.warn} warn`);

  const cf = await get('/api/finance/cash-flow?from=2026-01-01&to=2026-12-31');
  check('Cash flow statement', !!cf.opening && Array.isArray(cf.operating), `net change=${cf.net_change}`);

  const rpt = await get('/api/reports/cash-flow?from=2026-01-01&to=2026-12-31');
  check('Cash flow report export data', Array.isArray(rpt.rows), `${(rpt.rows || []).length} rows`);
  const salRpt = await get('/api/reports/salary-register?from=2026-01-01&to=2026-12-31');
  check('Salary register report', Array.isArray(salRpt.rows) && salRpt.rows.length >= 2, `${(salRpt.rows || []).length} rows`);

  const fySum = await get('/api/finance/fiscal-years/1/summary');
  check('FY summary endpoint', !!fySum.fy && fySum.fy.fy_code === '2026-27', `net profit=${fySum.net_profit}`);

  const dash = await get('/api/dashboard');
  check('Dashboard financial KPIs', dash.kpis && 'net_profit_today' in dash.kpis && 'cash_balance' in dash.kpis,
    `cash=${dash.kpis?.cash_balance} bank=${dash.kpis?.bank_balance} np_today=${dash.kpis?.net_profit_today}`);

  const passed = results.filter(r => r.ok).length;
  console.log(`\n===== ${passed}/${results.length} checks passed =====`);
  process.exit(passed === results.length ? 0 : 1);
}
main().catch(e => { console.log('FATAL', e); process.exit(1); });
