import oracledb from 'oracledb';
import { friendlyError } from '../logger.js';
import { q, one } from '../db.js';

// Allocate a purchase's paid_amount across manufacturers proportionally to
// each manufacturer's share of the purchase line totals, then write one
// MANU_LEDGER 'PURCHASE' row per manufacturer. Idempotent per pur_id.
export async function recordPurchaseLedger(conn, purId, user){
  const dup=await conn.execute(`select count(*) n from manu_ledger where ref_type='PUR' and ref_id=:p`,[purId],{outFormat:oracledb.OUT_FORMAT_OBJECT});
  if(Number(dup.rows[0].N)>0) return;
  const hdr=await conn.execute(`select pur_id, net_amount, paid_amount, due_amount from pur_header where pur_id=:p`,[purId],{outFormat:oracledb.OUT_FORMAT_OBJECT});
  if(!hdr.rows.length) return;
  const h=hdr.rows[0];
  const net=Number(h.NET_AMOUNT)||0, paid=Number(h.PAID_AMOUNT)||0;
  if(net<=0) return;
  const groups=await conn.execute(
    `select nvl(d.med_id,0) med_id, m.manufacturer_id, sum(d.amount) line_total, count(*) cnt
       from pur_detail d left join med_mst m on m.med_id=d.med_id
      where d.pur_id=:p group by nvl(d.med_id,0), m.manufacturer_id`,
    [purId],{outFormat:oracledb.OUT_FORMAT_OBJECT});
  // collapse to per-manufacturer totals (a med maps to one manufacturer anyway)
  const byMfr={}; let grand=0;
  for(const g of groups.rows){
    const mid=g.MANUFACTURER_ID==null?null:Number(g.MANUFACTURER_ID);
    const lt=Number(g.LINE_TOTAL)||0;
    byMfr[mid]=(byMfr[mid]||0)+lt; grand+=lt;
  }
  if(grand<=0) return;
  // scale factor: header net may differ from raw line sum (header discount)
  const scale=net/grand;
  const keys=Object.keys(byMfr);
  let paidLeft=paid, inserted=0;
  for(let idx=0; idx<keys.length; idx++){
    const k=keys[idx];
    const mid=k==='null'?null:Number(k);
    const lineTotal=byMfr[k]*scale;
    let pAlloc;
    if(idx===keys.length-1) pAlloc=Math.min(paidLeft, lineTotal); // last absorbs rounding
    else { pAlloc=Math.round((paid*(byMfr[k]*scale)/net)*100)/100; paidLeft-=pAlloc; }
    const due=Math.max(0, Math.round((lineTotal-pAlloc)*100)/100);
    await conn.execute(`insert into manu_ledger(manufacturer_id,txn_date,txn_type,ref_type,ref_id,pur_id,amount,paid_amount,due_amount,narration,created_by)
      values(:mid,systimestamp,'PURCHASE','PUR',:pur,:pur,:amt,:paid,:due,:nar,:u)`,
      {mid,pur:purId,amt:Math.round(lineTotal*100)/100,paid:Math.round(pAlloc*100)/100,due,nar:`Purchase ${purId}`,u:user||'api'});
    inserted++;
  }
  return inserted;
}

// Allocate a payment amount across the manufacturers of one purchase,
// proportional to each manufacturer's outstanding ledger due for that pur.
export async function applyPaymentToManufacturers(conn, purId, amount, refType, refId, user){
  let rem=Number(amount)||0;
  if(rem<=0) return;
  const rows=await conn.execute(
    `select manufacturer_id,
            sum(case when txn_type='PURCHASE' then amount else 0 end) purch,
            sum(case when txn_type='PURCHASE' then paid_amount else 0 end) paid,
            sum(case when txn_type='PAYMENT' then amount else 0 end) paid_later
       from manu_ledger where pur_id=:p group by manufacturer_id`,
    [purId],{outFormat:oracledb.OUT_FORMAT_OBJECT});
  const outs=rows.rows.map(r=>{
    const due=Math.max(0,(Number(r.PURCH)||0)-(Number(r.PAID)||0)-(Number(r.PAID_LATER)||0));
    return {mid:r.MANUFACTURER_ID==null?null:Number(r.MANUFACTURER_ID),due};
  }).filter(o=>o.due>0.004);
  const totalDue=outs.reduce((s,o)=>s+o.due,0);
  if(totalDue<=0) return 0;
  let inserted=0;
  for(let idx=0; idx<outs.length; idx++){
    const o=outs[idx];
    let alloc;
    if(idx===outs.length-1) alloc=rem;
    else { alloc=Math.round((rem*o.due/totalDue)*100)/100; rem-=alloc; }
    if(alloc<=0) continue;
    await conn.execute(`insert into manu_ledger(manufacturer_id,txn_date,txn_type,ref_type,ref_id,pur_id,amount,paid_amount,due_amount,narration,created_by)
      values(:mid,systimestamp,'PAYMENT',:rt,:rid,:pur,:amt,0,0,:nar,:u)`,
      {mid:o.mid,rt:refType,rid:refId,pur:purId,amt:alloc,nar:`Payment allocated to purchase ${purId}`,u:user||'api'});
    inserted++;
  }
  return inserted;
}

export function mountManuLedger(app){
  // per-manufacturer summary + grand total due
  app.get('/api/manu-ledger', async (req,res)=>{
    try{
      const rows=await q(
        `select nvl(l.manufacturer_id,0) manufacturer_id,
                nvl(m.manufacturer_name,'Unspecified') manufacturer_name,
                sum(case when l.txn_type='PURCHASE' then l.amount else 0 end) total_purchased,
                sum(case when l.txn_type='PURCHASE' then l.paid_amount else 0 end)
                  + sum(case when l.txn_type='PAYMENT' then l.amount else 0 end) total_paid,
                sum(case when l.txn_type='PURCHASE' then nvl(l.due_amount,0) else 0 end) purchase_due,
                sum(case when l.txn_type='PAYMENT' then l.amount else 0 end) payments_made
           from manu_ledger l left join med_manufacturer m on m.manufacturer_id=l.manufacturer_id
          group by l.manufacturer_id, m.manufacturer_name
          order by manufacturer_name`);
      const summary=rows.map(r=>{
        const purchased=Number(r.total_purchased)||0, paid=Number(r.total_paid)||0;
        const due=Math.max(0, Math.round((purchased-paid)*100)/100);
        return {manufacturer_id:r.manufacturer_id||null, manufacturer_name:r.manufacturer_name,
          total_purchased:purchased, total_paid:Math.round(paid*100)/100, current_due:due};
      });
      const grandDue=summary.reduce((s,r)=>s+r.current_due,0);
      res.json({rows:summary, total_due:Math.round(grandDue*100)/100});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });

  // transaction history for one manufacturer
  app.get('/api/manu-ledger/:id', async (req,res)=>{
    try{
      const rows=await q(
        `select l.ledger_id,l.txn_date,l.txn_type,l.ref_type,l.ref_id,l.pur_id,
                l.amount,l.paid_amount,l.due_amount,l.narration,l.created_by,
                h.pur_no
           from manu_ledger l left join pur_header h on h.pur_id=l.pur_id
          where l.manufacturer_id=:id order by l.txn_date desc, l.ledger_id desc fetch first 200 rows only`,
        {id:req.params.id});
      res.json({rows});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });

  // record a payment directly against a manufacturer
  app.post('/api/manu-ledger/payments', async (req,res)=>{
    try{
      const b=req.body||{};
      const mid=b.manufacturer_id;
      if(!mid) return res.status(400).json({error:'manufacturer_id required'});
      const amt=Number(b.amount);
      if(!isFinite(amt)||amt<=0) return res.status(400).json({error:'amount must be a positive number'});
      const method=(b.payment_method||'CASH').toUpperCase();
      const pm=await one(`select method_code from fin_payment_method where is_active='Y'
        and (upper(method_code)=:m or upper(method_name)=:m) fetch first 1 rows only`,{m:method});
      if(!pm) return res.status(400).json({error:`Unknown or inactive payment method: ${b.payment_method}`});
      const { pool } = await import('../db.js');
      const conn=await pool.getConnection();
      let payId;
      try{
        const ins=await conn.execute(`insert into par_payment(party_type,party_id,pay_date,amount,payment_method,account_id,reference_no,ref_type,ref_id,is_refund,narration,created_by)
          values('S',:pid,nvl(to_date(:pd,'YYYY-MM-DD'),systimestamp),:amt,nvl(:pm,'CASH'),:acct,:ref,'MANU_PAY',null,'N',:nar,:cb)
          returning payment_id into :pid2`,
          {pid:mid,pd:b.pay_date,amt,pm:pm.method_code,acct:b.account_id,ref:b.reference_no,nar:b.narration||'Manufacturer payment',cb:'api',pid2:{dir:oracledb.BIND_OUT,type:oracledb.NUMBER}},{outFormat:oracledb.OUT_FORMAT_OBJECT});
        payId=Number(ins.outBinds.pid2);
        // journal: Dr AP / Cr cash (manufacturer payable settled via cash)
        const gl=await conn.execute(`select apharma.pkg_util.gl_account_for_method(:m) cash_acct, apharma.pkg_util.gl_account('AP') party_acct from dual`,
          {m:pm.method_code},{outFormat:oracledb.OUT_FORMAT_OBJECT});
        const g=gl.rows[0];
        const lines=[{account_id:g.PARTY_ACCT,dr:amt,cr:0,narration:'Manufacturer payment'},{account_id:g.CASH_ACCT,dr:0,cr:amt,narration:'Payment to manufacturer'}];
        await conn.execute(`declare l_cl clob; l_j number;
          begin l_cl := :lines;
            l_j := apharma.pkg_finance.post_journal(systimestamp,:nar,'MANU_PAYMENT',:rid,:ref,l_cl,:u);
            :j := l_j; end;`,
          {nar:`Manufacturer payment ${b.reference_no||''}`.trim(),rid:payId,ref:b.reference_no||null,lines:JSON.stringify(lines),u:'api',j:{dir:oracledb.BIND_OUT,type:oracledb.NUMBER}},{outFormat:oracledb.OUT_FORMAT_OBJECT});
        await conn.execute(`insert into manu_ledger(manufacturer_id,txn_date,txn_type,ref_type,ref_id,pur_id,amount,paid_amount,due_amount,narration,created_by)
          values(:mid,systimestamp,'PAYMENT','MANUPAY',:rid,null,:amt,0,0,:nar,:u)`,
          {mid,rid:payId,amt,nar:b.narration||'Manufacturer payment',u:'api'});
        await conn.commit();
      }catch(e){ await conn.rollback(); await conn.close(); throw e; }
      await conn.close();
      res.json({ok:true,payment_id:payId});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
}
