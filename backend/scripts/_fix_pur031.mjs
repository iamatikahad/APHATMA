import oracledb from 'oracledb';
import { pool } from '../src/db.js';
import { applyPaymentToManufacturers } from '../src/routes/manuLedger.js';

const PUR_ID = 168, AMT = 200, METHOD = 'CASH';
const conn = await pool.getConnection();
try {
  const h = await conn.execute(`select * from pur_header where pur_id=:p for update`, [PUR_ID], { outFormat: oracledb.OUT_FORMAT_OBJECT });
  const hdr = h.rows[0];
  if (hdr.STATUS !== 'CONFIRMED') throw new Error('not confirmed: ' + hdr.STATUS);
  if (Number(hdr.PAID_AMOUNT) !== 0) throw new Error('already has paid_amount ' + hdr.PAID_AMOUNT);

  const pm = await conn.execute(`select method_code from fin_payment_method where is_active='Y' and (upper(method_code)=upper(:m) or upper(method_name)=upper(:m)) fetch first 1 rows only`, [METHOD, METHOD], { outFormat: oracledb.OUT_FORMAT_OBJECT });
  const mcode = pm.rows[0].METHOD_CODE;

  const ins = await conn.execute(`insert into par_payment(party_type,party_id,pay_date,amount,payment_method,reference_no,ref_type,ref_id,is_refund,narration,created_by)
    values('S',:pid,systimestamp,:amt,:pm,null,'PURCHASE',:rid,'N',:nar,'api')
    returning payment_id into :pid2`,
    { pid: hdr.SUPPLIER_ID, amt: AMT, pm: mcode, rid: PUR_ID, nar: 'Purchase payment ' + hdr.PUR_NO, pid2: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
  const payId = Number(ins.outBinds.pid2);

  // journal: Dr AP / Cr cash-method account (same pattern as /api/payments)
  const gl = await conn.execute(`select apharma.pkg_util.gl_account_for_method(:m) cash_acct, apharma.pkg_util.gl_account('AP') party_acct from dual`, [mcode], { outFormat: oracledb.OUT_FORMAT_OBJECT });
  const g = gl.rows[0];
  const lines = [
    { account_id: g.PARTY_ACCT, dr: AMT, cr: 0, narration: 'AP settlement' },
    { account_id: g.CASH_ACCT, dr: 0, cr: AMT, narration: 'Payment to supplier' },
  ];
  await conn.execute(`declare l_cl clob; l_j number; begin l_cl := :lines;
    l_j := apharma.pkg_finance.post_journal(systimestamp,:nar,'PARTY_PAYMENT',:rid,:ref,l_cl,:u); :j := l_j; end;`,
    { nar: 'Supplier payment ' + hdr.PUR_NO, rid: payId, ref: null, lines: JSON.stringify(lines), u: 'api', j: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } }, { outFormat: oracledb.OUT_FORMAT_OBJECT });

  await conn.execute(`update pur_header set paid_amount=nvl(paid_amount,0)+:a, due_amount=due_amount-:a where pur_id=:id`, { a: AMT, id: PUR_ID });
  await applyPaymentToManufacturers(conn, PUR_ID, AMT, 'PAY', payId, 'api');
  await conn.commit();
  console.log('fixed pur', PUR_ID, 'payment_id', payId);
} catch (e) { await conn.rollback(); console.log('ERR', e.message); }
await conn.close();
process.exit(0);
