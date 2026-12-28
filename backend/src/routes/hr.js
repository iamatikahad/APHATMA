import oracledb from 'oracledb';
import { friendlyError } from '../logger.js';
import { q, one } from '../db.js';
import { mountCrud } from '../crud.js';

async function glId(conn, sub) {
  const r = await conn.execute(`select apharma.pkg_util.gl_account(:s) id from dual`, { s: sub },
    { outFormat: oracledb.OUT_FORMAT_OBJECT });
  return Number(r.rows[0].ID);
}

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

export function mountHr(app) {
  mountCrud(app, '/api/hr/employees', 'hr_employee', {
    pk: 'EMP_ID', pkName: 'emp_id',
    cols: ['emp_id', 'emp_code', 'emp_name', 'designation', 'phone', 'join_date', 'basic_salary', 'status'],
    order: 'emp_name', searchCols: ['emp_code', 'emp_name', 'phone'],
    autoCode: { col: 'emp_code', type: 'EMP' },
    uniqueCols: [{ col: 'emp_code', label: 'employee code' }],
    softStatus: { col: 'status', val: 'I' }
  });

  app.get('/api/hr/salary', async (req, res) => {
    try {
      const b = {};
      let sql = `select s.sal_id, s.emp_id, e.emp_code, e.emp_name, s.salary_month,
          s.gross_amount, s.deduction, s.net_amount, s.pay_date, s.payment_method,
          s.status, s.narration, s.created_by, s.created_date, s.paid_by, s.paid_date,
          s.accrual_je_id, s.payment_je_id
        from hr_salary s join hr_employee e on e.emp_id = s.emp_id where 1=1`;
      if (req.query.month) { sql += ` and s.salary_month=:m`; b.m = req.query.month; }
      if (req.query.emp_id) { sql += ` and s.emp_id=:e`; b.e = req.query.emp_id; }
      sql += ` order by s.salary_month desc, e.emp_name`;
      res.json({ rows: await q(sql, b) });
    } catch (e) { res.status(500).json({ error: friendlyError(e) }); }
  });

  // create salary accrual (optionally pay immediately)
  app.post('/api/hr/salary', async (req, res) => {
    try {
      const b = req.body || {};
      const month = String(b.salary_month || '');
      if (!/^\d{4}-\d{2}$/.test(month)) return res.status(400).json({ error: 'salary_month must be YYYY-MM' });
      const emp = await one(`select emp_id, emp_name from hr_employee where emp_id=:id and status='A'`, { id: b.emp_id });
      if (!emp) return res.status(400).json({ error: 'Employee not found or inactive' });
      const gross = Number(b.gross_amount), ded = Number(b.deduction || 0);
      if (!isFinite(gross) || gross <= 0) return res.status(400).json({ error: 'gross_amount must be positive' });
      if (!isFinite(ded) || ded < 0 || ded >= gross) return res.status(400).json({ error: 'deduction must be >= 0 and < gross' });
      const net = +(gross - ded).toFixed(2);
      const dup = await one(`select sal_id from hr_salary where emp_id=:e and salary_month=:m and status<>'CANCELLED'`, { e: b.emp_id, m: month });
      if (dup) return res.status(409).json({ error: `Salary for ${month} already exists for this employee` });

      const payNow = b.pay_now === true || b.pay_now === 'Y' || b.pay_now === 'true';
      const { pool } = await import('../db.js');
      const conn = await pool.getConnection();
      let salId;
      try {
        const ins = await conn.execute(
          `insert into hr_salary(emp_id,salary_month,gross_amount,deduction,net_amount,pay_date,payment_method,narration,created_by)
           values(:e,:m,:g,:d,:n,nvl(to_date(:pd,'YYYY-MM-DD'),trunc(systimestamp)),:pm,:nar,:u)
           returning sal_id into :sid`,
          { e: b.emp_id, m: month, g: gross, d: ded, n: net, pd: b.pay_date || null,
            pm: payNow ? (b.payment_method || 'CASH') : null,
            nar: b.narration || null, u: 'api',
            sid: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } },
          { outFormat: oracledb.OUT_FORMAT_OBJECT });
        salId = Number(ins.outBinds.sid);
        const nar = `Salary ${month} - ${emp.emp_name}`;
        const payDate = b.pay_date || new Date();

        const expAcct = await glId(conn, 'EXP_SALARY');
        const salPayAcct = await glId(conn, 'SALARY_PAYABLE');
        const lines = [{ account_id: expAcct, dr: gross, cr: 0, narration: 'Salary expense' }];
        if (net > 0) lines.push({ account_id: salPayAcct, dr: 0, cr: net, narration: 'Salary payable' });
        if (ded > 0) lines.push({ account_id: await glId(conn, 'OTHER'), dr: 0, cr: ded, narration: 'Deductions payable' });
        const accrualJe = await postJournal(conn, { jeDate: payDate, narration: nar, refType: 'SALARY', refId: salId, refNo: month, lines, user: 'api' });

        let status = 'ACCRUED', payJe = null;
        if (payNow && net > 0) {
          const method = String(b.payment_method || 'CASH').toUpperCase();
          const pm = await one(`select method_code from fin_payment_method where is_active='Y'
            and (upper(method_code)=:m or upper(method_name)=:m) fetch first 1 rows only`, { m: method });
          if (!pm) throw new Error(`Unknown or inactive payment method: ${b.payment_method}`);
          const cashAcct = Number((await conn.execute(
            `select apharma.pkg_util.gl_account_for_method(:m) id from dual`, { m: pm.method_code },
            { outFormat: oracledb.OUT_FORMAT_OBJECT })).rows[0].ID);
          payJe = await postJournal(conn, {
            jeDate: payDate, narration: `Salary paid ${month} - ${emp.emp_name}`,
            refType: 'SALARY_PAY', refId: salId, refNo: month, user: 'api',
            lines: [
              { account_id: salPayAcct, dr: net, cr: 0, narration: 'Salary payable settled' },
              { account_id: cashAcct, dr: 0, cr: net, narration: `Paid by ${pm.method_code}` }
            ]
          });
          status = 'PAID';
        }

        await conn.execute(
          `update hr_salary set accrual_je_id=:aj, payment_je_id=:pj, status=:st,
             paid_by=case when :st='PAID' then 'api' end, paid_date=case when :st='PAID' then systimestamp end
           where sal_id=:id`,
          { aj: accrualJe, pj: payJe, st: status, id: salId });
        await conn.commit();
        res.json({ ok: true, id: salId, status });
      } catch (e) { await conn.rollback(); await conn.close(); throw e; }
      finally { try { await conn.close(); } catch (_) {} }
    } catch (e) { res.status(400).json({ error: friendlyError(e) }); }
  });

  // pay an accrued salary
  app.post('/api/hr/salary/:id/pay', async (req, res) => {
    try {
      const s = await one(`select * from hr_salary where sal_id=:id`, { id: req.params.id });
      if (!s) return res.status(404).json({ error: 'Salary record not found' });
      if (s.status !== 'ACCRUED') return res.status(400).json({ error: `Salary is ${s.status}, only ACCRUED can be paid` });
      const method = String(req.body?.payment_method || 'CASH').toUpperCase();
      const pm = await one(`select method_code from fin_payment_method where is_active='Y'
        and (upper(method_code)=:m or upper(method_name)=:m) fetch first 1 rows only`, { m: method });
      if (!pm) return res.status(400).json({ error: `Unknown or inactive payment method: ${method}` });

      const { pool } = await import('../db.js');
      const conn = await pool.getConnection();
      try {
        const salPayAcct = await glId(conn, 'SALARY_PAYABLE');
        const cashAcct = Number((await conn.execute(
          `select apharma.pkg_util.gl_account_for_method(:m) id from dual`, { m: pm.method_code },
          { outFormat: oracledb.OUT_FORMAT_OBJECT })).rows[0].ID);
        const payJe = await postJournal(conn, {
          jeDate: req.body?.pay_date || new Date(), narration: `Salary paid ${s.salary_month}`,
          refType: 'SALARY_PAY', refId: s.sal_id, refNo: s.salary_month, user: 'api',
          lines: [
            { account_id: salPayAcct, dr: Number(s.net_amount), cr: 0, narration: 'Salary payable settled' },
            { account_id: cashAcct, dr: 0, cr: Number(s.net_amount), narration: `Paid by ${pm.method_code}` }
          ]
        });
        await conn.execute(`update hr_salary set status='PAID', payment_je_id=:j, payment_method=:pm,
          paid_by='api', paid_date=systimestamp where sal_id=:id`,
          { j: payJe, pm: pm.method_code, id: s.sal_id });
        await conn.commit();
        res.json({ ok: true, id: s.sal_id, status: 'PAID' });
      } catch (e) { await conn.rollback(); await conn.close(); throw e; }
      finally { try { await conn.close(); } catch (_) {} }
    } catch (e) { res.status(400).json({ error: friendlyError(e) }); }
  });

  // cancel an accrued (unpaid) salary — reverses the accrual journal too
  app.post('/api/hr/salary/:id/cancel', async (req, res) => {
    try {
      const s = await one(`select sal_id,status,accrual_je_id from hr_salary where sal_id=:id`, { id: req.params.id });
      if (!s) return res.status(404).json({ error: 'Salary record not found' });
      if (s.status !== 'ACCRUED') return res.status(400).json({ error: 'Only ACCRUED salary can be cancelled; reverse the journal for PAID records' });
      const { pool } = await import('../db.js');
      const conn = await pool.getConnection();
      try {
        if (s.accrual_je_id) {
          await conn.execute(`begin apharma.pkg_finance.reverse_journal(:id,:u,:r); end;`,
            { id: s.accrual_je_id, u: 'api', r: 'Salary cancelled' });
        }
        await conn.execute(`update hr_salary set status='CANCELLED' where sal_id=:id`, { id: s.sal_id });
        await conn.commit();
        res.json({ ok: true });
      } catch (e) { await conn.rollback(); await conn.close(); throw e; }
      finally { try { await conn.close(); } catch (_) {} }
    } catch (e) { res.status(400).json({ error: friendlyError(e) }); }
  });
}
