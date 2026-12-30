import { db } from './db.js';
import { mountCrud, nextDocNo } from './crud.js';
import { auditLog } from './auth.js';

const all = (sql, ...p) => db.prepare(sql).all(...p);
const get = (sql, ...p) => db.prepare(sql).get(...p);
const run = (sql, ...p) => db.prepare(sql).run(...p);
const j = res => (rows) => res.json(rows);

export function mountRoutes(app) {
  // ---------- masters ----------
  mountCrud(app, '/api/branches', 'org_branch', { pk: 'BRANCH_ID', cols: ['branch_id','branch_code','branch_name','address','phone','email','is_head','status'], order: 'branch_name', searchCols: ['branch_code','branch_name','phone'], uniqueCols: [{col:'branch_code',label:'branch code'}], softStatus: {col:'status',val:'I'} });
  mountCrud(app, '/api/warehouses', 'org_warehouse', { pk: 'WAREHOUSE_ID', cols: ['warehouse_id','branch_id','warehouse_code','warehouse_name','is_default','status'], order: 'warehouse_name', searchCols: ['warehouse_code','warehouse_name'], uniqueCols: [{col:'warehouse_code',label:'warehouse code'}], softStatus: {col:'status',val:'I'} });
  mountCrud(app, '/api/manufacturers', 'med_manufacturer', { pk: 'MANUFACTURER_ID', cols: ['manufacturer_id','manufacturer_name','contact_person','phone','email','address','status'], order: 'manufacturer_name', searchCols: ['manufacturer_name','contact_person'], uniqueCols: [{col:'manufacturer_name',label:'manufacturer name'}], softStatus: {col:'status',val:'I'} });
  mountCrud(app, '/api/categories', 'med_category', { pk: 'CATEGORY_ID', cols: ['category_id','category_name','description','status'], order: 'category_name', searchCols: ['category_name'], uniqueCols: [{col:'category_name',label:'category name'}], softStatus: {col:'status',val:'I'} });
  mountCrud(app, '/api/dosage-forms', 'med_dosage_form', { pk: 'DOSAGE_FORM_ID', cols: ['dosage_form_id','dosage_form','description'], order: 'dosage_form', searchCols: ['dosage_form'], uniqueCols: [{col:'dosage_form',label:'dosage form'}] });
  mountCrud(app, '/api/units', 'med_unit', { pk: 'UNIT_ID', cols: ['unit_id','unit_name','description'], order: 'unit_name', searchCols: ['unit_name'], uniqueCols: [{col:'unit_name',label:'unit name'}] });
  mountCrud(app, '/api/expense-categories', 'fin_expense_category', { pk: 'EXP_CAT_ID', cols: ['exp_cat_id','cat_name','gl_account_id','status'], order: 'cat_name', searchCols: ['cat_name'], uniqueCols: [{col:'cat_name',label:'category name'}], softStatus: {col:'status',val:'I'} });
  mountCrud(app, '/api/accounts', 'fin_account', { pk: 'ACCOUNT_ID', cols: ['account_id','account_code','account_name','account_type','sub_type','is_group','status'], order: 'account_code', searchCols: ['account_code','account_name'], softStatus: {col:'status',val:'I'} });
  mountCrud(app, '/api/generics', 'med_generic', { pk: 'GENERIC_ID', cols: ['generic_id','generic_name','description','status'], order: 'generic_name', searchCols: ['generic_name'], uniqueCols: [{col:'generic_name',label:'generic name'}], softStatus: {col:'status',val:'I'} });
  mountCrud(app, '/api/payment-methods', 'fin_payment_method', { pk: 'METHOD_ID', cols: ['method_id','method_code','method_name','gl_sub_type','is_active','sort_order'], order: 'sort_order', searchCols: ['method_code','method_name'] });
  mountCrud(app, '/api/reasons', 'org_reason', { pk: 'REASON_ID', cols: ['reason_id','reason_type','reason_name','status'], order: 'reason_name', searchCols: ['reason_name'] });
  mountCrud(app, '/api/customers', 'par_customer', { pk: 'CUSTOMER_ID', pkName: 'customer_id', cols: ['customer_id','customer_code','customer_name','phone','phone2','email','address','opening_balance','opening_date','status'], order: 'customer_name', searchCols: ['customer_code','customer_name','phone'], autoCode: { col: 'customer_code', type: 'CUST' }, uniqueCols: [{col:'customer_code',label:'customer code'}], softStatus: {col:'status',val:'I'} });
  mountCrud(app, '/api/suppliers', 'par_supplier', { pk: 'SUPPLIER_ID', pkName: 'supplier_id', cols: ['supplier_id','supplier_code','supplier_name','contact_person','phone','phone2','email','address','opening_balance','opening_date','opening_type','status'], order: 'supplier_name', searchCols: ['supplier_code','supplier_name','phone'], autoCode: { col: 'supplier_code', type: 'SUPP' }, uniqueCols: [{col:'supplier_code',label:'supplier code'}], softStatus: {col:'status',val:'I'} });

  // ---------- parties extras ----------
  app.get('/api/customers/by-phone', (req, res) => {
    const p = String(req.query.phone || '').replace(/\D/g, '');
    if (p.length < 6) return res.json({ row: null });
    const row = get(`select customer_id,customer_code,customer_name,phone,email,address from par_customer
      where status='A' and replace(replace(replace(coalesce(phone,''),'-',''),' ',''),'+','') like ? order by customer_id limit 1`, `%${p.slice(-11)}`);
    res.json({ row: row || null });
  });
  app.get('/api/customers/:id/statement', (req, res) => {
    const cid = req.params.id;
    res.json({
      sales: all(`select inv_no,sale_date,net_amount,paid_amount,due_amount,status from sal_header where customer_id=? order by sale_date desc limit 100`, cid),
      returns: all(`select sret_no,return_date,total_amount,refund_amount,status from sal_return_h where customer_id=? order by return_date desc`, cid),
      payments: all(`select pay_date,amount,payment_method,reference_no,narration from par_payment where party_type='C' and party_id=? order by pay_date desc`, cid),
    });
  });
  app.get('/api/suppliers/:id/statement', (req, res) => {
    const sid = req.params.id;
    res.json({
      purchases: all(`select pur_no,pur_date,net_amount,paid_amount,due_amount,status from pur_header where supplier_id=? order by pur_date desc limit 100`, sid),
      payments: all(`select pay_date,amount,payment_method,reference_no,narration from par_payment where party_type='S' and party_id=? order by pay_date desc`, sid),
    });
  });

  // ---------- medicines ----------
  app.get('/api/medicines', (req, res) => {
    try {
      const params = []; let sql = `select m.med_id,m.med_code,m.barcode,m.med_name,m.generic_name,m.generic_id,m.strength,m.status,m.purchase_price,m.sale_price,m.reorder_level,
        g.generic_name generic_master, mf.manufacturer_name, cat.category_name, df.dosage_form, u.unit_name,
        coalesce((select sum(s.qty_on_hand) from inv_stock s join inv_batch b on b.batch_id=s.batch_id where b.med_id=m.med_id),0) stock
        from med_mst m
        left join med_generic g on g.generic_id=m.generic_id
        left join med_manufacturer mf on mf.manufacturer_id=m.manufacturer_id
        left join med_category cat on cat.category_id=m.category_id
        left join med_dosage_form df on df.dosage_form_id=m.dosage_form_id
        left join med_unit u on u.unit_id=m.unit_id
        where 1=1`;
      if (req.query.status) { sql += ` and m.status=?`; params.push(req.query.status); }
      const ts = String(req.query.q || '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
      if (ts.length) {
        const cols = `lower(coalesce(m.med_name,'')||' '||coalesce(m.generic_name,'')||' '||coalesce(g.generic_name,'')||' '||coalesce(mf.manufacturer_name,'')||' '||coalesce(m.med_code,'')||' '||coalesce(m.barcode,'')||' '||coalesce(m.strength,''))`;
        ts.forEach(t => { sql += ` and instr(${cols},?)>0`; params.push(t); });
      }
      sql += ` order by m.med_name limit ? offset ?`;
      params.push(Math.min(parseInt(req.query.limit) || 300, 1000), parseInt(req.query.offset) || 0);
      res.json({ rows: all(sql, ...params), total: null });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });
  app.get('/api/medicines/:id', (req, res) => {
    const m = get(`select * from med_mst where med_id=?`, req.params.id);
    res.json({ row: m || null });
  });
  mountCrud(app, '/api/medicines-crud', 'med_mst', { pk: 'MED_ID', pkName: 'med_id', cols: ['med_id','med_code','barcode','med_name','generic_name','generic_id','manufacturer_id','category_id','strength','dosage_form_id','unit_id','purchase_price','sale_price','reorder_level','description','status'], order: 'med_name', searchCols: ['med_name','med_code','generic_name'], softStatus: {col:'status',val:'I'} });
  // medicine create/update via /api/medicines (frontend uses this endpoint)
  app.post('/api/medicines', (req, res) => {
    try {
      const b = req.body || {}; const names = Object.keys(b).filter(k => k !== 'med_id' && k !== 'image' && b[k] !== '');
      if (!names.length) return res.status(400).json({ error: 'No fields' });
      if (b.med_code) { const d = get(`select med_id from med_mst where upper(med_code)=upper(?)`, b.med_code); if (d) return res.status(409).json({ error: 'Duplicate med code' }); }
      const info = run(`insert into med_mst (${names.join(',')},created_by,created_date) values (${names.map(()=>'?').join(',')},'api',datetime('now'))`, ...names.map(n => b[n]));
      res.json({ ok: true, id: info.lastInsertRowid });
    } catch (e) { res.status(400).json({ error: e.message }); }
  });
  app.put('/api/medicines/:id', (req, res) => {
    try {
      const b = req.body || {}; const names = Object.keys(b).filter(k => k !== 'med_id' && k !== 'image' && b[k] !== '');
      if (!names.length) return res.status(400).json({ error: 'No fields' });
      run(`update med_mst set ${names.map(n => `${n}=?`).join(',')},updated_by='api',updated_date=datetime('now') where med_id=?`, ...names.map(n => b[n]), req.params.id);
      res.json({ ok: true });
    } catch (e) { res.status(400).json({ error: e.message }); }
  });
  app.delete('/api/medicines/:id', (req, res) => {
    run(`update med_mst set status='I' where med_id=?`, req.params.id);
    res.json({ ok: true, deactivated: true });
  });

  // ---------- purchases ----------
  app.get('/api/purchases', (req, res) => {
    const params = []; let sql = `select h.pur_id,h.pur_no,s.supplier_name,h.pur_date,h.status,h.total_amount,h.net_amount,h.paid_amount,h.due_amount,h.grn_no,
      case when coalesce(h.paid_amount,0)<=0 then 'Due' when coalesce(h.paid_amount,0) < coalesce(h.net_amount,0)-0.004 then 'Partial' else 'Paid' end pay_status
      from pur_header h left join par_supplier s on s.supplier_id=h.supplier_id where 1=1`;
    if (req.query.status) { sql += ` and h.status=?`; params.push(req.query.status); }
    if (req.query.from) { sql += ` and h.pur_date>=?`; params.push(req.query.from); }
    if (req.query.to) { sql += ` and h.pur_date<?`; params.push(req.query.to + 'T23:59:59'); }
    sql += ` order by h.pur_id desc limit ? offset ?`;
    params.push(Math.min(parseInt(req.query.limit) || 50, 200), parseInt(req.query.offset) || 0);
    res.json({ rows: all(sql, ...params) });
  });
  app.get('/api/purchases/:id', (req, res) => {
    const h = get(`select h.*, s.supplier_name, w.warehouse_name from pur_header h
      left join par_supplier s on s.supplier_id=h.supplier_id left join org_warehouse w on w.warehouse_id=h.warehouse_id where h.pur_id=?`, req.params.id);
    const d = all(`select d.*, m.med_name, m.med_code from pur_detail d join med_mst m on m.med_id=d.med_id where d.pur_id=?`, req.params.id);
    const pays = all(`select * from par_payment where ref_type='PURCHASE' and ref_id=?`, req.params.id);
    res.json({ header: h || null, lines: d, payments: pays });
  });
  app.post('/api/purchases', (req, res) => {
    try {
      const b = req.body || {}; const items = b.items || [];
      if (!b.supplier_id || !b.warehouse_id || !items.length) return res.status(400).json({ error: 'supplier_id, warehouse_id, items required' });
      for (const it of items) {
        if (!it.med_id || !(Number(it.qty) > 0)) return res.status(400).json({ error: 'Each item needs a medicine and quantity > 0' });
        if (it.rate != null && !(Number(it.rate) >= 0)) return res.status(400).json({ error: 'Purchase rate cannot be negative' });
        if (!it.batch_no || !String(it.batch_no).trim()) return res.status(400).json({ error: 'Batch number is required for every item' });
        if (!it.expiry_date) return res.status(400).json({ error: 'Expiry date is required for every item' });
      }
      const wh = get(`select branch_id from org_warehouse where warehouse_id=?`, b.warehouse_id);
      const purNo = nextDocNo('PURCHASE');
      const info = run(`insert into pur_header(pur_no,supplier_id,branch_id,warehouse_id,pur_date,status,discount_type,discount_value,notes,created_by)
        values(?,?,?, ?,coalesce(?,datetime('now')),'DRAFT',?,coalesce(?,0),?,'api')`,
        purNo, b.supplier_id, wh?.branch_id || null, b.warehouse_id, b.pur_date || null, b.discount_type || 'NONE', b.discount_value ?? 0, b.notes || null);
      const purId = info.lastInsertRowid;
      for (const it of items) {
        run(`insert into pur_detail(pur_id,med_id,batch_no,expiry_date,mfg_date,qty,purchase_rate,discount,tax,amount)
          values(?,?,?,?,?,?,?,coalesce(?,0),coalesce(?,0),?*?-coalesce(?,0)+coalesce(?,0))`,
          purId, it.med_id, it.batch_no, it.expiry_date, it.mfg_date || null, it.qty, it.rate, it.discount ?? 0, it.tax ?? 0, it.qty, it.rate, it.discount ?? 0, it.tax ?? 0);
      }
      res.json({ ok: true, pur_id: purId });
    } catch (e) { res.status(400).json({ error: e.message }); }
  });
  app.post('/api/purchases/:id/confirm', (req, res) => {
    try {
      const purId = Number(req.params.id); const b = req.body || {};
      const h = get(`select * from pur_header where pur_id=?`, purId);
      if (!h) return res.status(404).json({ error: 'Purchase not found' });
      if (h.status !== 'DRAFT') return res.status(400).json({ error: 'Purchase is not in DRAFT status' });
      const lines = all(`select * from pur_detail where pur_id=?`, purId);
      if (!lines.length) return res.status(400).json({ error: 'Purchase has no items' });
      let total = 0;
      for (const d of lines) {
        const amt = Math.round((d.qty * d.purchase_rate - (d.discount || 0) + (d.tax || 0)) * 100) / 100;
        total += amt;
        // receive stock: find or create batch in warehouse
        let batch = get(`select batch_id from inv_batch where med_id=? and batch_no=?`, d.med_id, d.batch_no);
        if (!batch) {
          const bi = run(`insert into inv_batch(med_id,batch_no,expiry_date,mfg_date,purchase_rate,sale_price,received_qty,status,created_by,created_date)
            values(?,?,?,?,?,(select sale_price from med_mst where med_id=?),?,?, 'api',datetime('now'))`,
            d.med_id, d.batch_no, d.expiry_date, d.mfg_date, d.purchase_rate, d.med_id, d.qty, 'A');
          batch = { batch_id: bi.lastInsertRowid };
        }
        const st = get(`select stock_id,qty_on_hand from inv_stock where warehouse_id=? and batch_id=?`, h.warehouse_id, batch.batch_id);
        if (st) run(`update inv_stock set qty_on_hand=qty_on_hand+?,updated_date=datetime('now') where stock_id=?`, d.qty, st.stock_id);
        else run(`insert into inv_stock(warehouse_id,batch_id,qty_on_hand,updated_date) values(?,?,?,datetime('now'))`, h.warehouse_id, batch.batch_id, d.qty);
        const bal = (st?.qty_on_hand || 0) + d.qty;
        run(`insert into inv_ledger(trans_date,trans_type,ref_type,ref_id,ref_no,med_id,batch_id,warehouse_id,qty,rate,balance_qty,narration,created_by,created_date)
          values(datetime('now'),'IN','PURCHASE',?,?,?, ?,?,?,?,?,?, 'api',datetime('now'))`,
          purId, h.pur_no, d.med_id, batch.batch_id, h.warehouse_id, d.qty, d.purchase_rate, bal, `Purchase ${h.pur_no}`);
      }
      // discount
      let disc = 0;
      if (h.discount_type === 'PERCENT') disc = Math.round(total * (h.discount_value || 0) / 100 * 100) / 100;
      else if (h.discount_type === 'FIXED') disc = Math.min(h.discount_value || 0, total);
      const net = Math.round((total - disc) * 100) / 100;
      // payments
      let paid = 0;
      for (const p of (b.payments || [])) {
        const amt = Number(p.amount); if (!(amt > 0)) continue;
        const pm = get(`select method_code from fin_payment_method where is_active='Y' and (upper(method_code)=upper(?) or upper(method_name)=upper(?))`, p.method || p.payment_method || 'CASH', p.method || p.payment_method || 'CASH');
        run(`insert into par_payment(party_type,party_id,pay_date,amount,payment_method,reference_no,ref_type,ref_id,is_refund,narration,created_by,created_date)
          values('S',?,datetime('now'),?,?,?,?,null,'PURCHASE',?,'N',?,'api',datetime('now'))`,
          h.supplier_id, amt, pm?.method_code || 'CASH', `Purchase payment ${h.pur_no}`, purId, `Purchase payment ${h.pur_no}`);
        paid += amt;
      }
      if (paid > net + 0.005) return res.status(400).json({ error: `Payments (${paid}) exceed net amount (${net})` });
      const due = Math.max(0, Math.round((net - paid) * 100) / 100);
      run(`update pur_header set status='CONFIRMED',total_amount=?,discount_amt=?,net_amount=?,paid_amount=?,due_amount=?,confirmed_by='api',confirmed_date=datetime('now') where pur_id=?`,
        Math.round(total * 100) / 100, disc, net, paid, due, purId);
      // journals: Dr Inventory(net+? ) Cr AP(due) Cr Cash/Bank(paid) — simplified
      postJournal(net, paid, due, h.pur_no, 'PURCHASE', purId, 'Purchase ' + h.pur_no);
      // manufacturer ledger
      recordPurchaseLedger(purId);
      res.json({ ok: true });
    } catch (e) { res.status(400).json({ error: e.message }); }
  });
  app.post('/api/purchases/:id/cancel', (req, res) => {
    const h = get(`select status from pur_header where pur_id=?`, req.params.id);
    if (!h) return res.status(404).json({ error: 'Not found' });
    if (h.status === 'CONFIRMED') return res.status(400).json({ error: 'Confirmed purchase cannot be cancelled — use return' });
    run(`update pur_header set status='CANCELLED',cancelled_by='api',cancelled_date=datetime('now') where pur_id=?`, req.params.id);
    res.json({ ok: true });
  });
  app.post('/api/purchases/:id/return', (req, res) => {
    try {
      const purId = Number(req.params.id); const b = req.body || {};
      const h = get(`select * from pur_header where pur_id=?`, purId);
      if (!h || h.status !== 'CONFIRMED') return res.status(400).json({ error: 'Only confirmed purchases can be returned' });
      const pretNo = nextDocNo('PRET');
      const ri = run(`insert into pur_return_h(pret_no,pur_id,supplier_id,branch_id,warehouse_id,return_date,total_amount,status,reason,created_by,created_date,cash_amount)
        values(?,?,?,?,?,datetime('now'),?,'CONFIRMED',?,'api',datetime('now'),?)`,
        pretNo, purId, h.supplier_id, h.branch_id, h.warehouse_id, 0, b.reason || null, 0);
      const pretId = ri.lastInsertRowid; let total = 0;
      for (const it of (b.items || [])) {
        const d = get(`select * from pur_detail where pur_id=? and med_id=?`, purId, it.med_id);
        const qty = Number(it.qty) || 0; const rate = d?.purchase_rate || 0;
        const amt = Math.round(qty * rate * 100) / 100; total += amt;
        run(`insert into pur_return_d(pret_id,med_id,batch_id,qty,rate,amount,pur_dtl_id) values(?,?,?,?,?,?,?)`,
          pretId, it.med_id, it.batch_id || null, qty, rate, amt, d?.pur_dtl_id || null);
        // reduce stock
        if (it.batch_id) {
          const st = get(`select stock_id,qty_on_hand from inv_stock where warehouse_id=? and batch_id=?`, h.warehouse_id, it.batch_id);
          if (st) run(`update inv_stock set qty_on_hand=max(0,qty_on_hand-?),updated_date=datetime('now') where stock_id=?`, qty, st.stock_id);
          run(`insert into inv_ledger(trans_date,trans_type,ref_type,ref_id,ref_no,med_id,batch_id,warehouse_id,qty,rate,balance_qty,narration,created_by,created_date)
            values(datetime('now'),'OUT','PURCHASE_RETURN',?,?,?,?,?,?,?,?,?,'api',datetime('now'))`,
            pretId, pretNo, it.med_id, it.batch_id, h.warehouse_id, -qty, rate, (st?.qty_on_hand || 0) - qty, `Purchase return ${pretNo}`);
        }
      }
      run(`update pur_return_h set total_amount=? where pret_id=?`, Math.round(total * 100) / 100, pretId);
      res.json({ ok: true, return_id: pretId });
    } catch (e) { res.status(400).json({ error: e.message }); }
  });
  app.get('/api/purchase-returns', (req, res) => res.json({ rows: all(`select * from pur_return_h order by pret_id desc limit 100`) }));

  // ---------- manufacturer ledger ----------
  function recordPurchaseLedger(purId) {
    const dup = get(`select count(*) n from manu_ledger where ref_type='PUR' and ref_id=?`, purId).n;
    if (dup) return;
    const h = get(`select net_amount,paid_amount from pur_header where pur_id=?`, purId);
    const net = h.net_amount || 0, paid = h.paid_amount || 0;
    if (net <= 0) return;
    const groups = all(`select m.manufacturer_id, sum(d.qty*d.purchase_rate - coalesce(d.discount,0) + coalesce(d.tax,0)) lt
      from pur_detail d join med_mst m on m.med_id=d.med_id where d.pur_id=? group by m.manufacturer_id`, purId);
    const grand = groups.reduce((s, g) => s + (g.lt || 0), 0); if (grand <= 0) return;
    const scale = net / grand; let paidLeft = paid;
    groups.forEach((g, i) => {
      const lineTotal = (g.lt || 0) * scale;
      let pAlloc = i === groups.length - 1 ? Math.min(paidLeft, lineTotal) : Math.round(paid * lineTotal / net * 100) / 100;
      if (i !== groups.length - 1) paidLeft -= pAlloc;
      const due = Math.max(0, Math.round((lineTotal - pAlloc) * 100) / 100);
      run(`insert into manu_ledger(manufacturer_id,txn_date,txn_type,ref_type,ref_id,pur_id,amount,paid_amount,due_amount,narration,created_by,created_date)
        values(?,datetime('now'),'PURCHASE','PUR',?,?,?,?,?,?,?,'api',datetime('now'))`,
        g.manufacturer_id, purId, purId, Math.round(lineTotal * 100) / 100, Math.round(pAlloc * 100) / 100, due, `Purchase ${purId}`);
    });
  }
  function applyPaymentToManufacturers(purId, amount, refType, refId) {
    let rem = Number(amount) || 0; if (rem <= 0) return;
    const rows = all(`select manufacturer_id,
        sum(case when txn_type='PURCHASE' then amount else 0 end) purch,
        sum(case when txn_type='PURCHASE' then paid_amount else 0 end) paid,
        sum(case when txn_type='PAYMENT' then amount else 0 end) paid_later
      from manu_ledger where pur_id=? group by manufacturer_id`, purId);
    const outs = rows.map(r => ({ mid: r.manufacturer_id, due: Math.max(0, (r.purch || 0) - (r.paid || 0) - (r.paid_later || 0)) })).filter(o => o.due > 0.004);
    const totalDue = outs.reduce((s, o) => s + o.due, 0); if (totalDue <= 0) return;
    outs.forEach((o, i) => {
      const alloc = i === outs.length - 1 ? rem : Math.round(rem * o.due / totalDue * 100) / 100;
      if (i !== outs.length - 1) rem -= alloc;
      if (alloc <= 0) return;
      run(`insert into manu_ledger(manufacturer_id,txn_date,txn_type,ref_type,ref_id,pur_id,amount,narration,created_by,created_date)
        values(?,datetime('now'),'PAYMENT',?,?,?,?,?,'api',datetime('now'))`, o.mid, refType, refId, purId, alloc, `Payment allocated to purchase ${purId}`);
    });
  }
  app.get('/api/manu-ledger', (req, res) => {
    const rows = all(`select coalesce(l.manufacturer_id,0) manufacturer_id, coalesce(m.manufacturer_name,'Unspecified') manufacturer_name,
      sum(case when l.txn_type='PURCHASE' then l.amount else 0 end) total_purchased,
      sum(case when l.txn_type='PURCHASE' then l.paid_amount else 0 end) + sum(case when l.txn_type='PAYMENT' then l.amount else 0 end) total_paid
      from manu_ledger l left join med_manufacturer m on m.manufacturer_id=l.manufacturer_id group by l.manufacturer_id, m.manufacturer_name order by manufacturer_name`);
    const summary = rows.map(r => {
      const purchased = r.total_purchased || 0, paid = r.total_paid || 0;
      return { manufacturer_id: r.manufacturer_id || null, manufacturer_name: r.manufacturer_name, total_purchased: purchased, total_paid: Math.round(paid * 100) / 100, current_due: Math.max(0, Math.round((purchased - paid) * 100) / 100) };
    });
    res.json({ rows: summary, total_due: Math.round(summary.reduce((s, r) => s + r.current_due, 0) * 100) / 100 });
  });
  app.get('/api/manu-ledger/:id', (req, res) => {
    res.json({ rows: all(`select l.*, h.pur_no from manu_ledger l left join pur_header h on h.pur_id=l.pur_id
      where l.manufacturer_id=? order by l.txn_date desc, l.ledger_id desc limit 200`, req.params.id) });
  });
  app.post('/api/manu-ledger/payments', (req, res) => {
    try {
      const b = req.body || {}; const amt = Number(b.amount);
      if (!b.manufacturer_id) return res.status(400).json({ error: 'manufacturer_id required' });
      if (!(amt > 0)) return res.status(400).json({ error: 'amount must be a positive number' });
      const pm = get(`select method_code from fin_payment_method where is_active='Y' and (upper(method_code)=upper(?) or upper(method_name)=upper(?))`, (b.payment_method || 'CASH').toUpperCase(), (b.payment_method || 'CASH').toUpperCase());
      if (!pm) return res.status(400).json({ error: `Unknown payment method: ${b.payment_method}` });
      const pi = run(`insert into par_payment(party_type,party_id,pay_date,amount,payment_method,account_id,reference_no,ref_type,ref_id,is_refund,narration,created_by,created_date)
        values('S',?,datetime('now'),?,?,?,?,null,'MANU_PAY',null,'N',?,'api',datetime('now'))`,
        b.manufacturer_id, amt, pm.method_code, b.account_id || null, b.reference_no || null, b.narration || 'Manufacturer payment');
      const payId = pi.lastInsertRowid;
      run(`insert into manu_ledger(manufacturer_id,txn_date,txn_type,ref_type,ref_id,amount,narration,created_by,created_date)
        values(?,datetime('now'),'PAYMENT','MANUPAY',?,?,?,?, 'api',datetime('now'))`,
        b.manufacturer_id, payId, amt, b.narration || 'Manufacturer payment');
      res.json({ ok: true, payment_id: payId });
    } catch (e) { res.status(400).json({ error: e.message }); }
  });

  // ---------- payments ----------
  app.post('/api/payments', (req, res) => {
    try {
      const b = req.body || {};
      if (!b.party_type || !['C', 'S'].includes(b.party_type) || !b.party_id) return res.status(400).json({ error: 'Valid party_type (C/S) and party_id required' });
      const amt = Number(b.amount);
      if (!(amt > 0)) return res.status(400).json({ error: 'amount must be a positive number' });
      const method = (b.payment_method || 'CASH').toUpperCase();
      const pm = get(`select method_code from fin_payment_method where is_active='Y' and (upper(method_code)=? or upper(method_name)=?)`, method, method);
      if (!pm) return res.status(400).json({ error: `Unknown payment method: ${b.payment_method}` });
      const dup = get(`select payment_id from par_payment where party_type=? and party_id=? and amount=? and payment_method=?
        and coalesce(reference_no,'')=coalesce(?, '') and created_date>datetime('now','-15 seconds') limit 1`,
        b.party_type, b.party_id, amt, pm.method_code, b.reference_no || '');
      if (dup) return res.status(409).json({ error: 'Duplicate payment detected. Please wait before retrying.' });
      const pi = run(`insert into par_payment(party_type,party_id,pay_date,amount,payment_method,account_id,reference_no,ref_type,ref_id,is_refund,narration,created_by,created_date)
        values(?,?,datetime('now'),?,?,?,?,?,?,?,'N',?,'api',datetime('now'))`,
        b.party_type, b.party_id, amt, pm.method_code, b.account_id || null, b.reference_no || null, b.ref_type || null, b.ref_id || null, b.narration || '');
      const payId = pi.lastInsertRowid;
      postPartyJournal(b.party_type, amt, pm.method_code, payId, b.reference_no);
      // FIFO allocate to open docs
      const docs = b.party_type === 'S'
        ? all(`select pur_id id, due_amount due from pur_header where supplier_id=? and status='CONFIRMED' and due_amount>0 order by pur_date, pur_id`, b.party_id)
        : all(`select sal_id id, due_amount due from sal_header where customer_id=? and status='CONFIRMED' and due_amount>0 order by sale_date, sal_id`, b.party_id);
      let rem = amt;
      for (const d of docs) {
        if (rem <= 0.004) break;
        const alloc = Math.min(rem, d.due);
        if (alloc <= 0) continue;
        if (b.party_type === 'S') {
          run(`update pur_header set paid_amount=coalesce(paid_amount,0)+?, due_amount=due_amount-? where pur_id=?`, alloc, alloc, d.id);
          applyPaymentToManufacturers(d.id, alloc, 'PAY', payId);
        } else {
          run(`update sal_header set paid_amount=coalesce(paid_amount,0)+?, due_amount=due_amount-? where sal_id=?`, alloc, alloc, d.id);
        }
        rem -= alloc;
      }
      res.json({ ok: true });
    } catch (e) { res.status(400).json({ error: e.message }); }
  });

  // ---------- sales / POS ----------
  app.get('/api/sales', (req, res) => {
    const params = []; let sql = `select h.sal_id,h.inv_no,c.customer_name,h.sale_date,h.status,h.net_amount,h.paid_amount,h.due_amount,h.payment_method
      from sal_header h left join par_customer c on c.customer_id=h.customer_id where 1=1`;
    if (req.query.status) { sql += ` and h.status=?`; params.push(req.query.status); }
    if (req.query.from) { sql += ` and h.sale_date>=?`; params.push(req.query.from); }
    if (req.query.to) { sql += ` and h.sale_date<?`; params.push(req.query.to + 'T23:59:59'); }
    sql += ` order by h.sal_id desc limit ? offset ?`;
    params.push(Math.min(parseInt(req.query.limit) || 50, 200), parseInt(req.query.offset) || 0);
    res.json({ rows: all(sql, ...params) });
  });
  app.get('/api/sales/:id', (req, res) => {
    const h = get(`select h.*, c.customer_name, c.customer_code, c.phone cust_phone_db, w.warehouse_name, b.branch_name
      from sal_header h left join par_customer c on c.customer_id=h.customer_id
      left join org_warehouse w on w.warehouse_id=h.warehouse_id left join org_branch b on b.branch_id=h.branch_id where h.sal_id=?`, req.params.id);
    const d = all(`select d.*, m.med_name, m.med_code from sal_detail d left join med_mst m on m.med_id=d.med_id where d.sal_id=?`, req.params.id);
    const pays = all(`select * from sal_payment where sal_id=? order by pay_seq`, req.params.id);
    res.json({ header: h || null, lines: d, payments: pays });
  });
  app.post('/api/sales', (req, res) => {
    try {
      const b = req.body || {}; const items = b.items || [];
      if (!items.length) return res.status(400).json({ error: 'items required' });
      const wh = get(`select * from org_warehouse where warehouse_id=?`, b.warehouse_id) || get(`select * from org_warehouse where is_default='Y' limit 1`);
      const wid = b.warehouse_id || wh?.warehouse_id;
      const br = wh?.branch_id;
      // compute totals
      let subtotal = 0;
      const lines = items.map(it => {
        const qty = Number(it.qty); const rate = Number(it.rate) || 0;
        const amt = Math.round(qty * rate * 100) / 100; subtotal += amt;
        return { ...it, qty, rate, amt };
      });
      subtotal = Math.round(subtotal * 100) / 100;
      let disc = 0;
      if (b.discount_type === 'PERCENT') disc = Math.round(subtotal * (Number(b.discount_value) || 0) / 100 * 100) / 100;
      else if (b.discount_type === 'FIXED') disc = Math.min(Number(b.discount_value) || 0, subtotal);
      const net = Math.round((subtotal - disc) * 100) / 100;
      const payments = b.payments || (b.paid_amount != null ? [{ method: b.payment_method || 'CASH', amount: Number(b.paid_amount) }] : []);
      let paid = 0;
      for (const p of payments) { const a = Number(p.amount); if (a > 0) paid += a; }
      paid = Math.round(paid * 100) / 100;
      if (paid > net + 0.005) return res.status(400).json({ error: `Payments (${paid}) exceed net amount (${net})` });
      const change = Math.max(0, Math.round((paid - net) * 100) / 100);
      const due = Math.max(0, Math.round((net - paid) * 100) / 100);
      const invNo = nextDocNo('SALE');
      const si = run(`insert into sal_header(inv_no,branch_id,warehouse_id,customer_id,cashier_id,sale_date,status,subtotal,discount_type,discount_value,discount_amt,net_amount,paid_amount,change_amount,due_amount,payment_method,notes,created_by,created_date,cust_name,cust_phone)
        values(?,?,?,?,?,datetime('now'),'CONFIRMED',?,?,?,?,?,?,?,?,?,?, 'api',datetime('now'),?,?)`,
        invNo, br, wid, b.customer_id || null, b.cashier_id || null, subtotal, b.discount_type || 'NONE', b.discount_value || 0, disc, net, paid, change, due, b.payment_method || 'CASH', b.notes || null, b.customer_name || null, b.customer_phone || null);
      const salId = si.lastInsertRowid;
      let seq = 1;
      for (const it of lines) {
        // FIFO stock deduction
        let need = it.qty;
        const batches = all(`select s.stock_id,s.qty_on_hand,b.batch_id,b.batch_no,b.expiry_date,b.sale_price from inv_stock s join inv_batch b on b.batch_id=s.batch_id
          where b.med_id=? and s.warehouse_id=? and s.qty_on_hand>0 order by b.expiry_date`, it.med_id, wid);
        let firstBatch = null;
        for (const bk of batches) {
          if (need <= 0) break;
          const take = Math.min(need, bk.qty_on_hand);
          run(`update inv_stock set qty_on_hand=qty_on_hand-?,updated_date=datetime('now') where stock_id=?`, take, bk.stock_id);
          run(`insert into inv_ledger(trans_date,trans_type,ref_type,ref_id,ref_no,med_id,batch_id,warehouse_id,qty,rate,balance_qty,narration,created_by,created_date)
            values(datetime('now'),'OUT','SALE',?,?,?,?,?,?,?,?,?,?,'api',datetime('now'))`,
            salId, invNo, it.med_id, bk.batch_id, wid, -take, it.rate, bk.qty_on_hand - take, `Sale ${invNo}`);
          need -= take; if (!firstBatch) firstBatch = bk;
        }
        run(`insert into sal_detail(sal_id,med_id,batch_id,batch_no,expiry_date,qty,rate,amount) values(?,?,?,?,?,?,?,?)`,
          salId, it.med_id, firstBatch?.batch_id || null, firstBatch?.batch_no || it.batch_no || null, firstBatch?.expiry_date || it.expiry_date || null, it.qty, it.rate, it.amt);
      }
      for (const p of payments) {
        const a = Number(p.amount); if (!(a > 0)) continue;
        run(`insert into sal_payment(sal_id,pay_seq,payment_method,amount,created_by,created_date) values(?,?,?,?, 'api',datetime('now'))`,
          salId, seq++, p.method || p.payment_method || 'CASH', a);
      }
      postSaleJournal(net, paid, due, invNo, salId);
      res.json({ ok: true, sal_id: salId, inv_no: invNo });
    } catch (e) { res.status(400).json({ error: e.message }); }
  });
  app.post('/api/sales/:id/cancel', (req, res) => {
    const h = get(`select status from sal_header where sal_id=?`, req.params.id);
    if (!h) return res.status(404).json({ error: 'Not found' });
    if (h.status !== 'CONFIRMED') return res.status(400).json({ error: 'Already cancelled' });
    // restock
    const lines = all(`select * from sal_detail where sal_id=?`, req.params.id);
    for (const d of lines) {
      if (!d.batch_id) continue;
      run(`update inv_stock set qty_on_hand=qty_on_hand+?,updated_date=datetime('now') where batch_id=? and warehouse_id=?`, d.qty, d.batch_id, get(`select warehouse_id from sal_header where sal_id=?`, req.params.id).warehouse_id);
      run(`insert into inv_ledger(trans_date,trans_type,ref_type,ref_id,ref_no,med_id,batch_id,warehouse_id,qty,rate,balance_qty,narration,created_by,created_date)
        values(datetime('now'),'IN','SALE_CANCEL',?,?,?,?,?,?,?,?,?,'api',datetime('now'))`,
        req.params.id, '', d.med_id, d.batch_id, get(`select warehouse_id from sal_header where sal_id=?`, req.params.id).warehouse_id, d.qty, d.rate, 0, 'Sale cancelled');
    }
    run(`update sal_header set status='CANCELLED',cancelled_by='api',cancelled_date=datetime('now') where sal_id=?`, req.params.id);
    res.json({ ok: true });
  });
  app.post('/api/sales/:id/return', (req, res) => {
    try {
      const salId = Number(req.params.id); const b = req.body || {};
      const h = get(`select * from sal_header where sal_id=?`, salId);
      if (!h || h.status !== 'CONFIRMED') return res.status(400).json({ error: 'Only confirmed sales can be returned' });
      const sretNo = nextDocNo('SRET');
      const ri = run(`insert into sal_return_h(sret_no,sal_id,customer_id,branch_id,return_date,total_amount,refund_amount,refund_method,status,reason,created_by,created_date,cash_amount)
        values(?,?,?,?,datetime('now'),?,?,?,'CONFIRMED',?,'api',datetime('now'),?)`,
        sretNo, salId, h.customer_id, h.branch_id, 0, 0, b.refund_method || 'CASH', b.reason || null, 0);
      const sretId = ri.lastInsertRowid; let total = 0;
      for (const it of (b.items || [])) {
        const d = get(`select * from sal_detail where sal_id=? and med_id=?`, salId, it.med_id);
        const qty = Number(it.qty) || 0; const rate = d?.rate || 0;
        const amt = Math.round(qty * rate * 100) / 100; total += amt;
        run(`insert into sal_return_d(sret_id,sal_dtl_id,med_id,batch_id,qty,rate,amount) values(?,?,?,?,?,?,?)`,
          sretId, d?.sal_dtl_id || null, it.med_id, it.batch_id || d?.batch_id || null, qty, rate, amt);
        if (it.batch_id || d?.batch_id) {
          const bid = it.batch_id || d.batch_id;
          run(`update inv_stock set qty_on_hand=qty_on_hand+?,updated_date=datetime('now') where batch_id=? and warehouse_id=?`, qty, bid, h.warehouse_id);
          run(`insert into inv_ledger(trans_date,trans_type,ref_type,ref_id,ref_no,med_id,batch_id,warehouse_id,qty,rate,balance_qty,narration,created_by,created_date)
            values(datetime('now'),'IN','SALE_RETURN',?,?,?,?,?,?,?,?,?,'api',datetime('now'))`,
            sretId, sretNo, it.med_id, bid, h.warehouse_id, qty, rate, 0, `Sale return ${sretNo}`);
        }
      }
      run(`update sal_return_h set total_amount=?, refund_amount=? where sret_id=?`, Math.round(total * 100) / 100, Math.round(total * 100) / 100, sretId);
      res.json({ ok: true, return_id: sretId });
    } catch (e) { res.status(400).json({ error: e.message }); }
  });
  app.get('/api/sale-returns', (req, res) => res.json({ rows: all(`select * from sal_return_h order by sret_id desc limit 100`) }));

  // ---------- inventory ----------
  app.get('/api/inventory/stock', (req, res) => {
    const params = [];
    let sql = `select s.stock_id,s.warehouse_id,w.warehouse_name,b.batch_id,b.batch_no,b.expiry_date,b.mfg_date,b.purchase_rate,b.sale_price,b.received_qty,b.med_id,m.med_name,m.med_code,m.strength,
      s.qty_on_hand from inv_stock s join inv_batch b on b.batch_id=s.batch_id join med_mst m on m.med_id=b.med_id
      left join org_warehouse w on w.warehouse_id=s.warehouse_id where s.qty_on_hand<>0`;
    if (req.query.warehouse) { sql += ` and s.warehouse_id=?`; params.push(req.query.warehouse); }
    sql += ` order by m.med_name, b.expiry_date limit 1000`;
    res.json({ rows: all(sql, ...params) });
  });
  app.get('/api/inventory/ledger', (req, res) => {
    res.json({ rows: all(`select l.*, m.med_name, b.batch_no from inv_ledger l left join med_mst m on m.med_id=l.med_id left join inv_batch b on b.batch_id=l.batch_id order by l.ledger_id desc limit ?`, Math.min(parseInt(req.query.limit) || 500, 2000)) });
  });
  app.get('/api/inventory/low', (req, res) => {
    res.json({ rows: all(`select m.med_id,m.med_name,m.med_code,m.reorder_level,m.sale_price,
      coalesce((select sum(s.qty_on_hand) from inv_stock s join inv_batch b on b.batch_id=s.batch_id where b.med_id=m.med_id),0) stock
      from med_mst m where m.status='A' and m.reorder_level>0
      and coalesce((select sum(s.qty_on_hand) from inv_stock s join inv_batch b on b.batch_id=s.batch_id where b.med_id=m.med_id),0) <= m.reorder_level`) });
  });
  app.get('/api/inventory/expiry', (req, res) => {
    const days = parseInt(req.query.days) || 90;
    res.json({ rows: all(`select b.batch_id,b.batch_no,b.expiry_date,b.med_id,m.med_name,m.med_code,
      coalesce((select sum(s.qty_on_hand) from inv_stock s where s.batch_id=b.batch_id),0) qty
      from inv_batch b join med_mst m on m.med_id=b.med_id
      where b.expiry_date is not null and b.expiry_date <= date('now','+${days} days')
      order by b.expiry_date`) });
  });
  app.get('/api/inventory/valuation', (req, res) => {
    const rows = all(`select m.med_id,m.med_name,m.med_code,sum(s.qty_on_hand) qty, b.purchase_rate,
      sum(s.qty_on_hand)*b.purchase_rate value from inv_stock s join inv_batch b on b.batch_id=s.batch_id join med_mst m on m.med_id=b.med_id
      group by m.med_id,m.med_name,m.med_code,b.purchase_rate`);
    const total = rows.reduce((s, r) => s + (r.value || 0), 0);
    res.json({ rows, total: Math.round(total * 100) / 100 });
  });
  app.get('/api/inventory/batches', (req, res) => {
    res.json({ rows: all(`select b.*, m.med_name, m.med_code from inv_batch b join med_mst m on m.med_id=b.med_id order by b.batch_id desc limit 500`) });
  });
  app.post('/api/inventory/adjust', (req, res) => {
    try {
      const b = req.body || {}; const items = b.items || [];
      if (!b.warehouse_id || !items.length) return res.status(400).json({ error: 'warehouse_id and items required' });
      const adjNo = nextDocNo('ADJ');
      const ai = run(`insert into inv_adjust_h(adj_no,adj_date,branch_id,warehouse_id,adj_type,reason,status,created_by,created_date)
        values(?,?,(select branch_id from org_warehouse where warehouse_id=?),?,?,?,'POSTED','api',datetime('now'))`,
        adjNo, datetime_now(), b.warehouse_id, b.adj_type || 'ADJUST', b.reason || null);
      const adjId = ai.lastInsertRowid;
      for (const it of items) {
        const qty = Number(it.qty) || 0;
        run(`insert into inv_adjust_d(adj_id,med_id,batch_id,qty,rate) values(?,?,?,?,?)`, adjId, it.med_id, it.batch_id || null, qty, it.rate || 0);
        if (it.batch_id) {
          run(`update inv_stock set qty_on_hand=qty_on_hand+?,updated_date=datetime('now') where batch_id=? and warehouse_id=?`, qty, it.batch_id, b.warehouse_id);
        } else {
          // find or create batch
          let batch = get(`select batch_id from inv_batch where med_id=? and batch_no=?`, it.med_id, it.batch_no || 'ADJ-' + adjId);
          if (!batch) {
            const bi = run(`insert into inv_batch(med_id,batch_no,expiry_date,purchase_rate,sale_price,received_qty,status,created_by,created_date)
              values(?,?,?,?,0,'A','api',datetime('now'))`, it.med_id, it.batch_no || 'ADJ-' + adjId, it.expiry_date || null, it.rate || 0, get(`select sale_price from med_mst where med_id=?`, it.med_id)?.sale_price || 0);
            batch = { batch_id: bi.lastInsertRowid };
          }
          run(`insert into inv_stock(warehouse_id,batch_id,qty_on_hand,updated_date) values(?,?,?,datetime('now'))
            on conflict do nothing`, b.warehouse_id, batch.batch_id, qty);
          // upsert
          const st = get(`select stock_id from inv_stock where warehouse_id=? and batch_id=?`, b.warehouse_id, batch.batch_id);
          if (st) run(`update inv_stock set qty_on_hand=qty_on_hand+? where stock_id=?`, qty, st.stock_id);
        }
      }
      res.json({ ok: true, adj_id: adjId });
    } catch (e) { res.status(400).json({ error: e.message }); }
  });
  function datetime_now(){ return new Date().toISOString().slice(0,19).replace('T',' '); }

  // ---------- expenses ----------
  app.get('/api/expenses', (req, res) => {
    const params = []; let sql = `select e.*, c.cat_name, b.branch_name from fin_expense e left join fin_expense_category c on c.exp_cat_id=e.exp_cat_id left join org_branch b on b.branch_id=e.branch_id where 1=1`;
    if (req.query.from) { sql += ` and e.exp_date>=?`; params.push(req.query.from); }
    if (req.query.to) { sql += ` and e.exp_date<?`; params.push(req.query.to + 'T23:59:59'); }
    if (req.query.cat) { sql += ` and e.exp_cat_id=?`; params.push(req.query.cat); }
    sql += ` order by e.exp_id desc limit ?`; params.push(Math.min(parseInt(req.query.limit) || 200, 500));
    res.json({ rows: all(sql, ...params) });
  });
  app.post('/api/expenses', (req, res) => {
    try {
      const b = req.body || {};
      const amt = Number(b.amount); if (!(amt > 0)) return res.status(400).json({ error: 'amount must be positive' });
      const expNo = nextDocNo('EXP');
      const info = run(`insert into fin_expense(exp_no,exp_cat_id,branch_id,exp_date,amount,payment_method,account_id,description,created_by,created_date)
        values(?,?,?,?,?,?,?,?, 'api',datetime('now'))`,
        expNo, b.exp_cat_id || null, b.branch_id || null, b.exp_date || datetime_now(), amt, b.payment_method || 'CASH', b.account_id || null, b.description || null);
      res.json({ ok: true, id: info.lastInsertRowid });
    } catch (e) { res.status(400).json({ error: e.message }); }
  });
  app.put('/api/expenses/:id', (req, res) => {
    const b = req.body || {};
    const names = Object.keys(b).filter(k => b[k] !== '' && k !== 'exp_id');
    if (names.length) run(`update fin_expense set ${names.map(n => `${n}=?`).join(',')} where exp_id=?`, ...names.map(n => b[n]), req.params.id);
    res.json({ ok: true });
  });
  app.delete('/api/expenses/:id', (req, res) => { run(`delete from fin_expense where exp_id=?`, req.params.id); res.json({ ok: true }); });

  // ---------- finance ----------
  app.get('/api/finance/balance', (req, res) => {
    const cash = get(`select coalesce(sum(amount),0) v from par_payment where party_type='C'`)?.v || 0;
    const custDue = get(`select coalesce(sum(due_amount),0) v from sal_header where status='CONFIRMED' and due_amount>0`)?.v || 0;
    const suppDue = get(`select coalesce(sum(due_amount),0) v from pur_header where status='CONFIRMED' and due_amount>0`)?.v || 0;
    const exp = get(`select coalesce(sum(amount),0) v from fin_expense`)?.v || 0;
    res.json({ cash_in: cash, customer_due: custDue, supplier_due: suppDue, expenses: exp });
  });
  app.get('/api/finance/journal', (req, res) => {
    const params = [];
    let sql = `select h.*, (select group_concat(a.account_name||' Dr '||d.dr_amount||' Cr '||d.cr_amount,'; ') from fin_journal_d d join fin_account a on a.account_id=d.account_id where d.je_id=h.je_id) lines
      from fin_journal_h h where 1=1`;
    if (req.query.from) { sql += ` and h.je_date>=?`; params.push(req.query.from); }
    if (req.query.to) { sql += ` and h.je_date<?`; params.push(req.query.to + 'T23:59:59'); }
    sql += ` order by h.je_id desc limit ?`; params.push(Math.min(parseInt(req.query.limit) || 100, 500));
    res.json({ rows: all(sql, ...params) });
  });
  app.get('/api/finance/gl', (req, res) => {
    const aid = req.query.account_id;
    const rows = all(`select d.je_id,h.je_no,h.je_date,d.dr_amount,d.cr_amount,d.narration from fin_journal_d d join fin_journal_h h on h.je_id=d.je_id
      where d.account_id=? order by h.je_id`, aid);
    res.json({ rows });
  });
  app.get('/api/finance/trial', (req, res) => {
    res.json({ rows: all(`select a.account_id,a.account_code,a.account_name,a.account_type,
      coalesce((select sum(dr_amount-cr_amount) from fin_journal_d where account_id=a.account_id),0) balance
      from fin_account a where a.is_group='N' order by a.account_code`) });
  });
  app.get('/api/finance/profit', (req, res) => {
    const sales = get(`select coalesce(sum(net_amount),0) v from sal_header where status='CONFIRMED'`)?.v || 0;
    const cogs = get(`select coalesce(sum(d.qty*d.rate),0) v from sal_detail d join sal_header h on h.sal_id=d.sal_id where h.status='CONFIRMED'`)?.v || 0;
    const exp = get(`select coalesce(sum(amount),0) v from fin_expense`)?.v || 0;
    res.json({ sales, cogs, expenses: exp, gross_profit: Math.round((sales - cogs) * 100) / 100, net_profit: Math.round((sales - cogs - exp) * 100) / 100 });
  });
  app.get('/api/finance/cash', (req, res) => res.json({ rows: all(`select * from par_payment where payment_method in ('CASH','bKash','Nagad') order by pay_date desc limit 200`) }));
  app.get('/api/finance/bank', (req, res) => res.json({ rows: all(`select * from par_payment where payment_method not in ('CASH') order by pay_date desc limit 200`) }));
  app.get('/api/finance/fiscal', (req, res) => res.json({ rows: all(`select * from fin_fiscal_year`) }));
  app.get('/api/finance/capital', (req, res) => res.json({ rows: all(`select * from fin_account where account_type='CAPITAL' or sub_type='CAPITAL'`) }));
  app.get('/api/finance/reconcile', (req, res) => res.json({ rows: [] }));

  // ---------- dashboard ----------
  app.get('/api/dashboard', (req, res) => {
    const today = new Date().toISOString().slice(0, 10);
    const month = today.slice(0, 7);
    const kpis = {
      sales_today: get(`select coalesce(sum(net_amount),0) v from sal_header where status='CONFIRMED' and sale_date>=?`, today)?.v || 0,
      purch_today: get(`select coalesce(sum(net_amount),0) v from pur_header where status='CONFIRMED' and pur_date>=?`, today)?.v || 0,
      exp_today: get(`select coalesce(sum(amount),0) v from fin_expense where exp_date>=?`, today)?.v || 0,
      inv_value: get(`select coalesce(sum(s.qty_on_hand*b.purchase_rate),0) v from inv_stock s join inv_batch b on b.batch_id=s.batch_id`)?.v || 0,
      med_count: get(`select count(*) n from med_mst where status='A'`)?.n || 0,
      cust_due: get(`select coalesce(sum(due_amount),0) v from sal_header where status='CONFIRMED' and due_amount>0`)?.v || 0,
      supp_due: get(`select coalesce(sum(due_amount),0) v from pur_header where status='CONFIRMED' and due_amount>0`)?.v || 0,
      profit_today: 0, net_profit_today: 0, net_profit_month: 0, net_profit_ytd: 0,
      cash_balance: get(`select coalesce(sum(amount),0) v from par_payment where party_type='C'`)?.v || 0,
      bank_balance: 0, low_stock: get(`select count(*) n from med_mst m where m.status='A' and m.reorder_level>0 and coalesce((select sum(s.qty_on_hand) from inv_stock s join inv_batch b on b.batch_id=s.batch_id where b.med_id=m.med_id),0)<=m.reorder_level`)?.n || 0,
      expired: get(`select count(*) n from inv_batch where expiry_date<date('now')`)?.n || 0,
      near_expiry: get(`select count(*) n from inv_batch where expiry_date>=date('now') and expiry_date<=date('now','+90 days')`)?.n || 0,
    };
    const daily = all(`select sale_date d, sum(net_amount) v from sal_header where status='CONFIRMED' and sale_date>=date('now','-30 days') group by sale_date order by sale_date`);
    const monthly = all(`select substr(sale_date,1,7) m, sum(net_amount) v from sal_header where status='CONFIRMED' group by m order by m`);
    const recentSales = all(`select inv_no,sale_date,net_amount,paid_amount,due_amount,status from sal_header order by sal_id desc limit 10`);
    const recentPurch = all(`select pur_no,pur_date,net_amount,paid_amount,due_amount,status from pur_header order by pur_id desc limit 10`);
    res.json({ kpis, daily, monthly, recentSales, recentPurch });
  });

  // ---------- admin ----------
  app.get('/api/users', (req, res) => res.json({ rows: all(`select u.user_id,u.username,u.full_name,u.role_id,r.role_name,u.branch_id,u.email,u.phone,u.is_active,u.last_login,u.created_date from sec_user u left join sec_role r on r.role_id=u.role_id order by u.username`) }));
  app.post('/api/users', (req, res) => {
    try {
      const b = req.body || {};
      if (!b.username || !b.password) return res.status(400).json({ error: 'username and password required' });
      const dup = get(`select user_id from sec_user where upper(username)=upper(?)`, b.username);
      if (dup) return res.status(409).json({ error: 'Username already taken' });
      const info = run(`insert into sec_user(username,password_hash,full_name,role_id,branch_id,email,phone,is_active,created_by,created_date)
        values(?,?,?,?,?,?,?,coalesce(?,'Y'),'api',datetime('now'))`,
        b.username, hashPw(b.password), b.full_name || null, b.role_id || null, b.branch_id || null, b.email || null, b.phone || null, b.is_active || 'Y');
      res.json({ ok: true, id: info.lastInsertRowid });
    } catch (e) { res.status(400).json({ error: e.message }); }
  });
  app.put('/api/users/:id', (req, res) => {
    const b = req.body || {};
    const names = ['full_name','role_id','branch_id','email','phone','is_active'].filter(k => b[k] !== undefined);
    if (names.length) run(`update sec_user set ${names.map(n => `${n}=?`).join(',')} where user_id=?`, ...names.map(n => b[n]), req.params.id);
    if (b.password) run(`update sec_user set password_hash=?,password_changed_date=datetime('now') where user_id=?`, hashPw(b.password), req.params.id);
    res.json({ ok: true });
  });
  app.delete('/api/users/:id', (req, res) => { run(`update sec_user set is_active='I' where user_id=?`, req.params.id); res.json({ ok: true }); });
  app.get('/api/roles', (req, res) => res.json({ rows: all(`select * from sec_role`) }));
  app.get('/api/permissions', (req, res) => res.json({ rows: all(`select * from sec_permission order by module,perm_code`) }));
  app.get('/api/roles/:id/permissions', (req, res) => res.json({ rows: all(`select perm_id from sec_role_permission where role_id=?`, req.params.id) }));
  app.put('/api/roles/:id/permissions', (req, res) => {
    run(`delete from sec_role_permission where role_id=?`, req.params.id);
    for (const p of (req.body?.permission_ids || [])) run(`insert or ignore into sec_role_permission(role_id,perm_id) values(?,?)`, req.params.id, p);
    res.json({ ok: true });
  });
  app.get('/api/company', (req, res) => res.json({ row: get(`select * from org_company limit 1`) || null }));
  app.put('/api/company', (req, res) => {
    const b = req.body || {}; const names = Object.keys(b).filter(k => b[k] !== '' && k !== 'company_id' && k !== 'logo');
    if (names.length) run(`update org_company set ${names.map(n => `${n}=?`).join(',')},updated_date=datetime('now') where company_id=1`, ...names.map(n => b[n]));
    res.json({ ok: true });
  });
  app.get('/api/invoice-settings', (req, res) => res.json({ row: get(`select * from org_invoice_setting limit 1`) || null }));
  app.put('/api/invoice-settings', (req, res) => {
    const b = req.body || {};
    const row = get(`select setting_id from org_invoice_setting limit 1`);
    const names = Object.keys(b).filter(k => b[k] !== '' && k !== 'setting_id');
    if (row) { if (names.length) run(`update org_invoice_setting set ${names.map(n => `${n}=?`).join(',')},updated_date=datetime('now') where setting_id=?`, ...names.map(n => b[n]), row.setting_id); }
    else run(`insert into org_invoice_setting(${names.join(',')},created_date,updated_date) values (${names.map(()=>'?').join(',')},datetime('now'),datetime('now'))`, ...names.map(n => b[n]));
    res.json({ ok: true });
  });
  app.get('/api/audit', (req, res) => res.json({ rows: all(`select * from aud_log order by log_id desc limit ?`, Math.min(parseInt(req.query.limit) || 300, 1000)) }));

  // ---------- HR ----------
  app.get('/api/hr/employees', (req, res) => res.json({ rows: all(`select * from hr_employee order by emp_name`) }));
  mountCrud(app, '/api/hr/employees2', 'hr_employee', { pk: 'EMP_ID', pkName: 'emp_id', cols: ['emp_id','emp_code','emp_name','designation','phone','join_date','basic_salary','status'], order: 'emp_name', searchCols: ['emp_code','emp_name'], autoCode: { col: 'emp_code', type: 'EMP' }, uniqueCols: [{col:'emp_code',label:'emp code'}], softStatus: {col:'status',val:'I'} });
  app.get('/api/hr/salary', (req, res) => res.json({ rows: all(`select * from hr_salary order by sal_id desc limit 200`) }));
  app.post('/api/hr/salary', (req, res) => {
    const b = req.body || {};
    const info = run(`insert into hr_salary(emp_id,salary_month,gross_amount,deduction,net_amount,pay_date,payment_method,status,narration,created_by,created_date)
      values(?,?,?,?,?,?,?,?, 'api',datetime('now'))`,
      b.emp_id, b.salary_month, b.gross_amount || 0, b.deduction || 0, (b.gross_amount || 0) - (b.deduction || 0), b.pay_date || datetime_now(), b.payment_method || 'CASH', b.status || 'PAID', b.narration || null);
    res.json({ ok: true, id: info.lastInsertRowid });
  });

  // ---------- reports ----------
  app.get('/api/reports/sales', (req, res) => res.json({ rows: all(`select inv_no,sale_date,net_amount,paid_amount,due_amount,status from sal_header where status='CONFIRMED' order by sale_date desc limit 1000`) }));
  app.get('/api/reports/purchases', (req, res) => res.json({ rows: all(`select pur_no,pur_date,net_amount,paid_amount,due_amount,status from pur_header where status='CONFIRMED' order by pur_date desc limit 1000`) }));
  app.get('/api/reports/stock', (req, res) => res.json({ rows: all(`select m.med_name,m.med_code,sum(s.qty_on_hand) qty from inv_stock s join inv_batch b on b.batch_id=s.batch_id join med_mst m on m.med_id=b.med_id group by m.med_id,m.med_name,m.med_code`) }));
  app.get('/api/reports/expiry', (req, res) => res.json({ rows: all(`select b.batch_no,b.expiry_date,m.med_name,m.med_code,sum(s.qty_on_hand) qty from inv_batch b join med_mst m on m.med_id=b.med_id left join inv_stock s on s.batch_id=b.batch_id group by b.batch_id order by b.expiry_date`) }));
  app.get('/api/reports/due', (req, res) => res.json({
    customers: all(`select customer_name,sum(due_amount) due from sal_header h join par_customer c on c.customer_id=h.customer_id where h.status='CONFIRMED' and h.due_amount>0 group by h.customer_id`),
    suppliers: all(`select supplier_name,sum(due_amount) due from pur_header h join par_supplier s on s.supplier_id=h.supplier_id where h.status='CONFIRMED' and h.due_amount>0 group by h.supplier_id`),
  }));
  app.get('/api/reports/profit', (req, res) => {
    const rows = all(`select substr(h.sale_date,1,7) month, sum(h.net_amount) sales, sum(d.qty*d.rate) cogs from sal_header h join sal_detail d on d.sal_id=h.sal_id where h.status='CONFIRMED' group by month order by month`);
    res.json({ rows: rows.map(r => ({ ...r, profit: Math.round((r.sales - r.cogs) * 100) / 100 })) });
  });
}

// ---------- simplified GL journal helpers ----------
function glAccount(sub){
  const map = { CASH: 'CASH', BANK: 'BANK', AR: 'AR', AP: 'AP', INVENTORY: 'INVENTORY', SALES: 'SALES', COGS: 'COGS', EXPENSE: 'EXPENSE' };
  const code = map[sub] || sub;
  return get(`select account_id from fin_account where account_code=? or upper(account_name) like upper(?) limit 1`, code, '%' + code + '%')?.account_id || null;
}
function postJournal(net, paid, due, refNo, refType, refId, narr){
  const inv = glAccount('INVENTORY'), ap = glAccount('AP'), cash = glAccount('CASH');
  const lines = [];
  if (inv && net > 0) lines.push([inv, net, 0]);
  if (ap && due > 0) lines.push([ap, 0, due]);
  if (cash && paid > 0) lines.push([cash, 0, paid]);
  if (!lines.length) return;
  const jeNo = nextDocNo('JE');
  const ji = run(`insert into fin_journal_h(je_no,je_date,narration,ref_type,ref_id,ref_no,status,created_by,created_date) values(?,?,?,?,'POSTED','api',datetime('now'))`,
    jeNo, datetime_now(), narr, refType, refId, refNo);
  for (const [aid, dr, cr] of lines) run(`insert into fin_journal_d(je_id,account_id,dr_amount,cr_amount,narration) values(?,?,?,?,?)`, ji.lastInsertRowid, aid, dr, cr, narr);
}
function postPartyJournal(partyType, amt, method, payId, ref){
  const cash = glAccount(method === 'CASH' ? 'CASH' : 'BANK');
  const party = glAccount(partyType === 'C' ? 'AR' : 'AP');
  const lines = partyType === 'C'
    ? [[cash, amt, 0], [party, 0, amt]]
    : [[party, amt, 0], [cash, 0, amt]];
  const jeNo = nextDocNo('JE');
  const ji = run(`insert into fin_journal_h(je_no,je_date,narration,ref_type,ref_id,ref_no,status,created_by,created_date) values(?,?,?,?,'POSTED','api',datetime('now'))`,
    jeNo, datetime_now(), `${partyType === 'C' ? 'Customer receipt' : 'Supplier payment'} ${ref || ''}`, 'PARTY_PAYMENT', payId, ref || null);
  for (const [aid, dr, cr] of lines) if (aid) run(`insert into fin_journal_d(je_id,account_id,dr_amount,cr_amount,narration) values(?,?,?,?,?)`, ji.lastInsertRowid, aid, dr, cr, '');
}
function postSaleJournal(net, paid, due, invNo, salId){
  const sales = glAccount('SALES'), cogs = glAccount('COGS'), cash = glAccount('CASH'), ar = glAccount('AR');
  const lines = [];
  if (cash && paid > 0) lines.push([cash, paid, 0]);
  if (ar && due > 0) lines.push([ar, 0, due]);
  if (sales && net > 0) lines.push([sales, 0, net]);
  const jeNo = nextDocNo('JE');
  const ji = run(`insert into fin_journal_h(je_no,je_date,narration,ref_type,ref_id,ref_no,status,created_by,created_date) values(?,?,?,?,'POSTED','api',datetime('now'))`,
    jeNo, datetime_now(), `Sale ${invNo}`, 'SALE', salId, invNo);
  for (const [aid, dr, cr] of lines) if (aid) run(`insert into fin_journal_d(je_id,account_id,dr_amount,cr_amount,narration) values(?,?,?,?,?)`, ji.lastInsertRowid, aid, dr, cr, `Sale ${invNo}`);
}

import bcrypt from 'bcryptjs';
function hashPw(p) { return bcrypt.hashSync(String(p), 10); }
function datetime_now(){ return new Date().toISOString().slice(0,19).replace('T',' '); }
