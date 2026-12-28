import oracledb from 'oracledb';
import { friendlyError } from '../logger.js';
import { q, one } from '../db.js';

const CASH_SUBTYPES = ['CASH', 'BANK', 'CARD', 'MOBILE'];

async function postJournal(conn, { jeDate, narration, refType, refId, refNo, lines, user }) {
  const r = await conn.execute(
    `declare l_cl clob; l_j number;
     begin l_cl := :lines;
       l_j := apharma.pkg_finance.post_journal(:d,:nar,:rt,:rid,:refno,l_cl,:u);
       :j := l_j; end;`,
    { d: jeDate ? new Date(jeDate) : new Date(), nar: narration, rt: refType, rid: refId ?? null,
      refno: refNo ?? null, lines: JSON.stringify(lines), u: user || 'api',
      j: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } },
    { outFormat: oracledb.OUT_FORMAT_OBJECT });
  return Number(r.outBinds.j);
}

async function glId(conn, sub) {
  const r = await conn.execute(`select apharma.pkg_util.gl_account(:s) id from dual`, { s: sub },
    { outFormat: oracledb.OUT_FORMAT_OBJECT });
  return Number(r.rows[0].ID);
}

const validDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(Date.parse(s));

export function mountAccounting(app) {

  // ---------------- Fiscal years ----------------
  app.get('/api/finance/fiscal-years', async (req, res) => {
    try {
      res.json({ rows: await q(`select fy_id,fy_code,to_char(start_date,'YYYY-MM-DD') start_date,
          to_char(end_date,'YYYY-MM-DD') end_date,status,opening_done,close_je_id,
          closed_by,to_char(closed_date,'YYYY-MM-DD HH24:MI') closed_date,created_by
        from fin_fiscal_year order by start_date desc`) });
    } catch (e) { res.status(500).json({ error: friendlyError(e) }); }
  });

  app.post('/api/finance/fiscal-years', async (req, res) => {
    try {
      const b = req.body || {};
      if (!b.fy_code || !validDate(b.start_date) || !validDate(b.end_date))
        return res.status(400).json({ error: 'fy_code, start_date (YYYY-MM-DD) and end_date required' });
      if (b.end_date <= b.start_date) return res.status(400).json({ error: 'end_date must be after start_date' });
      const overlap = await one(`select fy_id from fin_fiscal_year
        where start_date <= to_date(:e,'YYYY-MM-DD') and end_date >= to_date(:s,'YYYY-MM-DD')`,
        { s: b.start_date, e: b.end_date });
      if (overlap) return res.status(409).json({ error: 'Date range overlaps an existing fiscal year' });
      const { pool } = await import('../db.js');
      const conn = await pool.getConnection();
      try {
        const r = await conn.execute(
          `insert into fin_fiscal_year(fy_code,start_date,end_date,status,created_by)
           values(:c,to_date(:s,'YYYY-MM-DD'),to_date(:e,'YYYY-MM-DD'),'OPEN','api') returning fy_id into :id`,
          { c: b.fy_code, s: b.start_date, e: b.end_date, id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } },
          { outFormat: oracledb.OUT_FORMAT_OBJECT });
        await conn.commit();
        res.json({ ok: true, id: Number(r.outBinds.id) });
      } catch (e) { await conn.rollback(); await conn.close(); throw e; }
      finally { try { await conn.close(); } catch (_) {} }
    } catch (e) { res.status(400).json({ error: friendlyError(e) }); }
  });

  // FY annual summary — the 15 owner questions in one call
  app.get('/api/finance/fiscal-years/:id/summary', async (req, res) => {
    try {
      const fy = await one(`select fy_id,fy_code,to_char(start_date,'YYYY-MM-DD') sd,
          to_char(end_date,'YYYY-MM-DD') ed,status
        from fin_fiscal_year where fy_id=:id`, { id: req.params.id });
      if (!fy) return res.status(404).json({ error: 'Fiscal year not found' });
      const f = fy.sd, t = fy.ed;
      const bb = { f, t };

      const [sales, purchases, pnl, expenses, stock, custDue, suppDue, cashPos, tb, bs] = await Promise.all([
        one(`select nvl(sum(net_amount),0) net, nvl(sum(paid_amount),0) paid, nvl(sum(due_amount),0) due, count(*) cnt
          from sal_header where status='CONFIRMED' and sale_date>=to_date(:f,'YYYY-MM-DD') and sale_date<to_date(:t,'YYYY-MM-DD')+1`, bb),
        one(`select nvl(sum(net_amount),0) net, nvl(sum(paid_amount),0) paid, nvl(sum(due_amount),0) due, count(*) cnt
          from pur_header where status='CONFIRMED' and pur_date>=to_date(:f,'YYYY-MM-DD') and pur_date<to_date(:t,'YYYY-MM-DD')+1`, bb),
        q(`select a.account_name, a.account_type,
             nvl(sum(case when a.account_type='INCOME' then l.cr_amount-l.dr_amount else l.dr_amount-l.cr_amount end),0) amt
           from fin_account a
           join fin_journal_d l on l.account_id=a.account_id
           join fin_journal_h h on h.je_id=l.je_id and h.status='POSTED' and h.ref_type<>'FY_CLOSE'
           where a.account_type in ('INCOME','EXPENSE')
             and h.je_date>=to_date(:f,'YYYY-MM-DD') and h.je_date<to_date(:t,'YYYY-MM-DD')+1
           group by a.account_name,a.account_type order by a.account_type,a.account_name`, bb),
        q(`select e.exp_cat_id, c.cat_name, nvl(sum(e.amount),0) total, count(*) cnt
           from fin_expense e left join fin_expense_category c on c.exp_cat_id=e.exp_cat_id
           where e.exp_date>=to_date(:f,'YYYY-MM-DD') and e.exp_date<to_date(:t,'YYYY-MM-DD')+1
           group by e.exp_cat_id, c.cat_name order by total desc`, bb).catch(() => []),
        one(`select nvl(sum(s.qty_on_hand*b.purchase_rate),0) value, nvl(sum(s.qty_on_hand),0) qty
           from inv_stock s join inv_batch b on b.batch_id=s.batch_id
           where s.qty_on_hand>0`, {}),
        one(`select nvl(sum(due_amount),0) due from sal_header where status='CONFIRMED' and due_amount>0`, {}),
        one(`select nvl(sum(due_amount),0) due from pur_header where status='CONFIRMED' and due_amount>0`, {}),
        one(`select nvl(sum(case when a.sub_type='CASH' then l.dr_amount-l.cr_amount else 0 end),0) cash,
                    nvl(sum(case when a.sub_type<>'CASH' and a.sub_type in ('BANK','CARD','MOBILE') then l.dr_amount-l.cr_amount else 0 end),0) bank
           from fin_journal_d l join fin_journal_h h on h.je_id=l.je_id and h.status='POSTED'
           join fin_account a on a.account_id=l.account_id
           where a.sub_type in ('CASH','BANK','CARD','MOBILE')`, {}),
        q(`select a.account_code,a.account_name,nvl(sum(l.dr_amount),0) dr,nvl(sum(l.cr_amount),0) cr
           from fin_account a
           left join (select d.* from fin_journal_d d
             join fin_journal_h h on h.je_id=d.je_id and h.status='POSTED'
             where h.je_date>=to_date(:f,'YYYY-MM-DD') and h.je_date<to_date(:t,'YYYY-MM-DD')+1) l on l.account_id=a.account_id
           group by a.account_code,a.account_name,a.account_id order by a.account_code`, bb),
        q(`select a.account_type,a.account_code,a.account_name,nvl(sum(l.bal),0) bal
           from fin_account a
           left join (select d.account_id, nvl(sum(d.dr_amount-d.cr_amount),0) bal
             from fin_journal_d d join fin_journal_h h on h.je_id=d.je_id and h.status='POSTED'
             group by d.account_id) l on l.account_id=a.account_id
           where a.account_type in ('ASSET','LIABILITY','EQUITY')
           group by a.account_type,a.account_code,a.account_name,a.account_id order by a.account_type,a.account_code`, {})
      ]);

      const income = pnl.filter(r => r.account_type === 'INCOME').reduce((s, r) => s + Number(r.amt), 0);
      const expenseAccts = pnl.filter(r => r.account_type === 'EXPENSE');
      const expenseTotal = expenseAccts.reduce((s, r) => s + Number(r.amt), 0);
      const netProfit = income - expenseTotal;
      res.json({
        fy: { fy_id: fy.fy_id, fy_code: fy.fy_code, start_date: f, end_date: t, status: fy.status },
        sales: { net: Number(sales.net || 0), paid: Number(sales.paid || 0), due: Number(sales.due || 0), invoices: Number(sales.cnt || 0) },
        purchases: { net: Number(purchases.net || 0), paid: Number(purchases.paid || 0), due: Number(purchases.due || 0), invoices: Number(purchases.cnt || 0) },
        pnl_lines: pnl, income_total: income, expense_total: expenseTotal, net_profit: netProfit,
        expense_summary: expenses,
        closing_inventory: { value: Number(stock.value || 0), qty: Number(stock.qty || 0) },
        customer_outstanding: Number(custDue.due || 0),
        supplier_outstanding: Number(suppDue.due || 0),
        cash_bank: { cash: Number(cashPos.cash || 0), bank: Number(cashPos.bank || 0) },
        trial_balance: tb, balance_sheet: bs
      });
    } catch (e) { res.status(500).json({ error: friendlyError(e) }); }
  });

  // close a fiscal year
  app.post('/api/finance/fiscal-years/:id/close', async (req, res) => {
    try {
      const { pool } = await import('../db.js');
      const conn = await pool.getConnection();
      let je;
      try {
        const r = await conn.execute(`begin :j := apharma.pkg_accounting.close_fiscal_year(:id,:u); end;`,
          { id: req.params.id, u: req.body?.user || 'api',
            j: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } },
          { outFormat: oracledb.OUT_FORMAT_OBJECT });
        je = r.outBinds.j;
        await conn.commit();
      } catch (e) { await conn.rollback(); await conn.close(); throw e; }
      await conn.close();
      res.json({ ok: true, close_je_id: je ? Number(je) : null });
    } catch (e) { res.status(400).json({ error: friendlyError(e) }); }
  });

  // ---------------- Manual journal (opening balances, adjustments) ----------------
  app.post('/api/finance/journal', async (req, res) => {
    try {
      const b = req.body || {};
      if (!b.narration) return res.status(400).json({ error: 'narration required' });
      const lines = Array.isArray(b.lines) ? b.lines : [];
      if (lines.length < 2) return res.status(400).json({ error: 'At least two journal lines required' });
      for (const l of lines) {
        const dr = Number(l.dr || 0), cr = Number(l.cr || 0);
        if (!l.account_id || (!dr && !cr) || (dr > 0 && cr > 0) || dr < 0 || cr < 0)
          return res.status(400).json({ error: 'Each line needs account_id and exactly one of positive dr/cr' });
      }
      const sumDr = lines.reduce((s, l) => s + Number(l.dr || 0), 0);
      const sumCr = lines.reduce((s, l) => s + Number(l.cr || 0), 0);
      if (Math.abs(sumDr - sumCr) > 0.004) return res.status(400).json({ error: `Journal not balanced: Dr ${sumDr.toFixed(2)} vs Cr ${sumCr.toFixed(2)}` });

      const { pool } = await import('../db.js');
      const conn = await pool.getConnection();
      try {
        const je = await postJournal(conn, {
          jeDate: b.je_date || new Date(), narration: b.narration,
          refType: b.ref_type || 'MANUAL', refId: b.ref_id ?? null, refNo: b.ref_no ?? null,
          lines: lines.map(l => ({ account_id: Number(l.account_id), dr: Number(l.dr || 0), cr: Number(l.cr || 0), narration: l.narration || null })),
          user: 'api'
        });
        await conn.commit();
        res.json({ ok: true, je_id: je });
      } catch (e) { await conn.rollback(); await conn.close(); throw e; }
      finally { try { await conn.close(); } catch (_) {} }
    } catch (e) { res.status(400).json({ error: friendlyError(e) }); }
  });

  // ---------------- Owner capital / drawings ----------------
  app.post('/api/finance/capital', async (req, res) => {
    try {
      const b = req.body || {};
      const type = String(b.type || '').toUpperCase();
      if (!['CAPITAL', 'DRAWING'].includes(type)) return res.status(400).json({ error: 'type must be CAPITAL or DRAWING' });
      const amt = Number(b.amount);
      if (!isFinite(amt) || amt <= 0) return res.status(400).json({ error: 'amount must be positive' });
      const method = String(b.payment_method || 'CASH').toUpperCase();
      const pm = await one(`select method_code from fin_payment_method where is_active='Y'
        and (upper(method_code)=:m or upper(method_name)=:m) fetch first 1 rows only`, { m: method });
      if (!pm) return res.status(400).json({ error: `Unknown or inactive payment method: ${b.payment_method}` });

      const { pool } = await import('../db.js');
      const conn = await pool.getConnection();
      try {
        const cashAcct = Number((await conn.execute(`select apharma.pkg_util.gl_account_for_method(:m) id from dual`,
          { m: pm.method_code }, { outFormat: oracledb.OUT_FORMAT_OBJECT })).rows[0].ID);
        const eqAcct = await glId(conn, type === 'CAPITAL' ? 'CAPITAL' : 'DRAWING');
        const je = await postJournal(conn, {
          jeDate: b.date || new Date(),
          narration: b.narration || (type === 'CAPITAL' ? 'Owner capital investment' : 'Owner drawings'),
          refType: type, refNo: b.reference_no ?? null, user: 'api',
          lines: type === 'CAPITAL'
            ? [{ account_id: cashAcct, dr: amt, cr: 0, narration: `Capital received via ${pm.method_code}` },
               { account_id: eqAcct, dr: 0, cr: amt, narration: 'Owner capital' }]
            : [{ account_id: eqAcct, dr: amt, cr: 0, narration: 'Owner drawings' },
               { account_id: cashAcct, dr: 0, cr: amt, narration: `Drawings paid via ${pm.method_code}` }]
        });
        await conn.commit();
        res.json({ ok: true, je_id: je });
      } catch (e) { await conn.rollback(); await conn.close(); throw e; }
      finally { try { await conn.close(); } catch (_) {} }
    } catch (e) { res.status(400).json({ error: friendlyError(e) }); }
  });

  // ---------------- Cash Flow Statement ----------------
  app.get('/api/finance/cash-flow', async (req, res) => {
    try {
      const b = { f: validDate(req.query.from) ? req.query.from : null,
                  t: validDate(req.query.to) ? req.query.to : null };
      const cond = ` and (:f is null or h.je_date>=to_date(:f,'YYYY-MM-DD'))
                      and (:t is null or h.je_date<to_date(:t,'YYYY-MM-DD')+1)`;

      const opening = await one(`select nvl(sum(case when a.sub_type='CASH' then l.dr_amount-l.cr_amount else 0 end),0) cash,
          nvl(sum(case when a.sub_type<>'CASH' then l.dr_amount-l.cr_amount else 0 end),0) bank
        from fin_journal_d l join fin_journal_h h on h.je_id=l.je_id and h.status='POSTED'
        join fin_account a on a.account_id=l.account_id
        where a.sub_type in (${CASH_SUBTYPES.map(s => `'${s}'`).join(',')})
          and h.je_date < nvl(to_date(:f,'YYYY-MM-DD'), date '1900-01-01')`, { f: b.f });

      const flows = await q(`with cl as (
          select case when oh.ref_type is not null then oh.ref_type else h.ref_type end eff_type,
                 l.dr_amount - l.cr_amount net
            from fin_journal_d l
            join fin_journal_h h on h.je_id=l.je_id and h.status='POSTED'
            join fin_account a on a.account_id=l.account_id
            left join fin_journal_h oh on h.ref_type='REVERSAL' and oh.je_id=h.ref_id
           where a.sub_type in (${CASH_SUBTYPES.map(s => `'${s}'`).join(',')}) ${cond})
        select eff_type, nvl(sum(net),0) net from cl group by eff_type order by eff_type`, b);

      const operating = [], financing = [], investing = [], other = [];
      const opTypes = new Set(['SALE', 'SALE_RETURN', 'PURCHASE', 'PURCHASE_RETURN', 'PARTY_PAYMENT', 'EXPENSE', 'SALARY_PAY', 'ADJ', 'TRF']);
      for (const r of flows) {
        const net = Number(r.net);
        const item = { type: r.eff_type, amount: net };
        if (r.eff_type === 'CAPITAL') financing.push({ ...item, label: 'Owner investment' });
        else if (r.eff_type === 'DRAWING') financing.push({ ...item, label: 'Owner drawings' });
        else if (r.eff_type === 'OPENING') other.push({ ...item, label: 'Opening balance entries' });
        else if (opTypes.has(r.eff_type) || r.eff_type === 'MANUAL' || r.eff_type === 'REVERSAL') operating.push(item);
        else other.push(item);
      }
      const netChange = flows.reduce((s, r) => s + Number(r.net), 0);
      const openTotal = Number(opening.cash || 0) + Number(opening.bank || 0);
      res.json({
        opening: { cash: Number(opening.cash || 0), bank: Number(opening.bank || 0), total: openTotal },
        operating, investing, financing, other,
        net_change: netChange,
        closing: { total: openTotal + netChange },
        note: 'Cash equivalents include Cash, Bank, Card Clearing and Mobile Banking accounts.'
      });
    } catch (e) { res.status(500).json({ error: friendlyError(e) }); }
  });

  // ---------------- Reconciliation checks ----------------
  app.get('/api/finance/reconcile', async (req, res) => {
    try {
      const checks = [];
      const add = (name, status, detail) => checks.push({ check: name, status, detail });

      // 1. every posted journal balanced
      const badJe = await one(`select count(*) c from (
          select h.je_id from fin_journal_h h join fin_journal_d l on l.je_id=h.je_id
          where h.status='POSTED' group by h.je_id having sum(l.dr_amount)<>sum(l.cr_amount))`);
      add('Journal entries balanced', Number(badJe.c) === 0 ? 'PASS' : 'FAIL',
        Number(badJe.c) === 0 ? 'All posted journals have Dr = Cr' : `${badJe.c} unbalanced journal(s)`);

      // 2. trial balance
      const tb = await one(`select nvl(sum(l.dr_amount),0) dr, nvl(sum(l.cr_amount),0) cr
        from fin_journal_d l join fin_journal_h h on h.je_id=l.je_id and h.status='POSTED'`);
      const tbDiff = Math.abs(Number(tb.dr) - Number(tb.cr));
      add('Trial balance', tbDiff < 0.01 ? 'PASS' : 'FAIL', `Total Dr ${Number(tb.dr).toFixed(2)} / Cr ${Number(tb.cr).toFixed(2)}`);

      // 3. no negative stock
      const neg = await one(`select count(*) c from inv_stock where qty_on_hand<0`);
      add('No negative stock', Number(neg.c) === 0 ? 'PASS' : 'FAIL', `${neg.c} stock row(s) with negative quantity`);

      // 4. stock ledger vs stock on hand
      const led = await one(`select nvl(sum(qty),0) q from inv_ledger`);
      const stk = await one(`select nvl(sum(qty_on_hand),0) q from inv_stock`);
      const qtyDiff = Math.abs(Number(led.q) - Number(stk.q));
      add('Stock ledger = stock on hand', qtyDiff < 0.001 ? 'PASS' : 'WARN',
        `Ledger qty ${Number(led.q)} vs on-hand ${Number(stk.q)} (diff ${qtyDiff})`);

      // 5. inventory valuation vs GL 1200
      const invVal = await one(`select nvl(sum(s.qty_on_hand*b.purchase_rate),0) v
        from inv_stock s join inv_batch b on b.batch_id=s.batch_id where s.qty_on_hand>0`);
      const glInv = await one(`select nvl(sum(l.dr_amount-l.cr_amount),0) bal
        from fin_journal_d l join fin_journal_h h on h.je_id=l.je_id and h.status='POSTED'
        join fin_account a on a.account_id=l.account_id where a.sub_type='INVENTORY'`);
      const invDiff = Math.abs(Number(invVal.v) - Number(glInv.bal));
      add('Inventory value = GL Inventory', invDiff < 1 ? 'PASS' : 'WARN',
        `Batch valuation ${Number(invVal.v).toFixed(2)} vs GL ${Number(glInv.bal).toFixed(2)} (diff ${invDiff.toFixed(2)})`);

      // 6. COGS sanity: sales COGS JE lines vs inventory relief — informational
      const cogs = await one(`select nvl(sum(l.dr_amount),0) c from fin_journal_d l
        join fin_journal_h h on h.je_id=l.je_id and h.status='POSTED'
        join fin_account a on a.account_id=l.account_id
        where a.sub_type='COGS' and h.ref_type='SALE'`);
      add('COGS posted for sales', 'INFO', `Total COGS debits on sales: ${Number(cogs.c).toFixed(2)}`);

      // 7. Balance sheet equation (all-time GL): A = L + E + current P&L result
      const bs = await q(`select a.account_type, nvl(sum(l.bal),0) bal
        from fin_account a
        left join (select d.account_id, nvl(sum(d.dr_amount-d.cr_amount),0) bal
          from fin_journal_d d join fin_journal_h h on h.je_id=d.je_id and h.status='POSTED'
          group by d.account_id) l on l.account_id=a.account_id
        where a.account_type in ('ASSET','LIABILITY','EQUITY','INCOME','EXPENSE')
        group by a.account_type`);
      const g = t => Number(bs.find(r => r.account_type === t)?.bal || 0);
      // asset balances are dr-positive; liab/equity cr-positive -> negate;
      // P&L: bal(dr-cr) summed over INCOME+EXPENSE, negated = net result added to equity
      const assets = g('ASSET'), liab = -g('LIABILITY'), eq = -g('EQUITY'), pnl = -(g('INCOME') + g('EXPENSE'));
      const bsDiff = Math.abs(assets - (liab + eq + pnl));
      add('Balance sheet balances (A = L + E + P&L)', bsDiff < 1 ? 'PASS' : 'FAIL',
        `Assets ${assets.toFixed(2)} vs Liabilities+Equity+CurrentResult ${(liab + eq + pnl).toFixed(2)} (diff ${bsDiff.toFixed(2)})`);

      // 8. Cash/Bank accounts vs cash-book movement
      const cashGl = await q(`select a.sub_type, nvl(sum(l.dr_amount-l.cr_amount),0) bal
        from fin_journal_d l join fin_journal_h h on h.je_id=l.je_id and h.status='POSTED'
        join fin_account a on a.account_id=l.account_id
        where a.sub_type in ('CASH','BANK','CARD','MOBILE') group by a.sub_type`);
      add('Cash & bank GL balances', 'INFO',
        cashGl.map(r => `${r.sub_type}: ${Number(r.bal).toFixed(2)}`).join(' | ') || 'No cash movements yet');

      // 9. Customer/supplier sub-ledgers vs control accounts (best effort)
      const arGl = await one(`select nvl(sum(l.dr_amount-l.cr_amount),0) bal
        from fin_journal_d l join fin_journal_h h on h.je_id=l.je_id and h.status='POSTED'
        join fin_account a on a.account_id=l.account_id where a.sub_type='AR'`);
      const arSub = await one(`select (select nvl(sum(due_amount),0) from sal_header where status='CONFIRMED')
          - (select nvl(sum(amount),0) from par_payment where party_type='C' and is_refund='N')
          + (select nvl(sum(amount),0) from par_payment where party_type='C' and is_refund='Y') sub from dual`);
      const arDiff = Math.abs(Number(arGl.bal) - Number(arSub.sub));
      add('Receivables: GL vs sub-ledger', arDiff < 1 ? 'PASS' : 'WARN',
        `GL AR ${Number(arGl.bal).toFixed(2)} vs computed ${Number(arSub.sub).toFixed(2)} (diff ${arDiff.toFixed(2)}). Invoice-level allocation is not tracked, so small differences are expected.`);

      const apGl = await one(`select nvl(sum(l.cr_amount-l.dr_amount),0) bal
        from fin_journal_d l join fin_journal_h h on h.je_id=l.je_id and h.status='POSTED'
        join fin_account a on a.account_id=l.account_id where a.sub_type='AP'`);
      const apSub = await one(`select (select nvl(sum(due_amount),0) from pur_header where status='CONFIRMED')
          - (select nvl(sum(amount),0) from par_payment where party_type='S' and is_refund='N')
          + (select nvl(sum(amount),0) from par_payment where party_type='S' and is_refund='Y') sub from dual`);
      const apDiff = Math.abs(Number(apGl.bal) - Number(apSub.sub));
      add('Payables: GL vs sub-ledger', apDiff < 1 ? 'PASS' : 'WARN',
        `GL AP ${Number(apGl.bal).toFixed(2)} vs computed ${Number(apSub.sub).toFixed(2)} (diff ${apDiff.toFixed(2)}). Invoice-level allocation is not tracked, so small differences are expected.`);

      // 10. closed FY closing entries exist
      const openFys = await one(`select count(*) c from fin_fiscal_year where status='OPEN'`);
      const closedNoJe = await one(`select count(*) c from fin_fiscal_year where status='CLOSED' and close_je_id is null`);
      add('Financial years', Number(closedNoJe.c) === 0 ? 'PASS' : 'WARN',
        `${openFys.c} open FY(s); ${closedNoJe.c} closed FY(s) without a closing journal`);

      const fails = checks.filter(c => c.status === 'FAIL').length;
      const warns = checks.filter(c => c.status === 'WARN').length;
      res.json({ checks, summary: { pass: checks.filter(c => c.status === 'PASS').length, warn: warns, fail: fails, info: checks.filter(c => c.status === 'INFO').length } });
    } catch (e) { res.status(500).json({ error: friendlyError(e) }); }
  });
}
