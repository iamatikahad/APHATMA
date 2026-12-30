import oracledb from 'oracledb';
import { friendlyError } from '../logger.js';
import { q, one } from '../db.js';
import { mountCrud } from '../crud.js';
import { emitChange } from '../sse.js';

export function mountParties(app){
  // exact phone lookup for POS member auto-fill (digits-only comparison)
  // NOTE: must be registered before mountCrud's /api/customers/:id route
  app.get('/api/customers/by-phone', async (req,res)=>{
    try{
      const p=(req.query.phone||'').replace(/\D/g,'');
      if(p.length<6) return res.json({row:null});
      const row=await one(`select customer_id,customer_code,customer_name,phone,email,address
        from par_customer where status='A'
          and regexp_replace(phone,'[^0-9]','')=:p
        order by customer_id fetch first 1 rows only`,{p});
      res.json({row});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });

  mountCrud(app,'/api/customers','par_customer',{pk:'CUSTOMER_ID',pkName:'customer_id',
    cols:['customer_id','customer_code','customer_name','phone','phone2','email','address','opening_balance','opening_date','status'],
    order:'customer_name',searchCols:['customer_code','customer_name','phone'],autoCode:{col:'customer_code',type:'CUST'},
    uniqueCols:[{col:'customer_code',label:'customer code'}],softStatus:{col:'status',val:'I'}});
  mountCrud(app,'/api/suppliers','par_supplier',{pk:'SUPPLIER_ID',pkName:'supplier_id',
    cols:['supplier_id','supplier_code','supplier_name','contact_person','phone','phone2','email','address','opening_balance','opening_date','opening_type','status'],
    order:'supplier_name',searchCols:['supplier_code','supplier_name','phone'],autoCode:{col:'supplier_code',type:'SUPP'},
    uniqueCols:[{col:'supplier_code',label:'supplier code'}],softStatus:{col:'status',val:'I'}});

  app.get('/api/customers/:id/statement', async (req,res)=>{
    try{
      const cid=req.params.id;
      const sales=await q(`select h.inv_no,h.sale_date,h.net_amount,h.paid_amount,h.due_amount,h.status
        from sal_header h where h.customer_id=:id order by h.sale_date desc fetch first 100 rows only`,{id:cid});
      const rets=await q(`select r.sret_no,r.return_date,r.total_amount,r.refund_amount,r.status
        from sal_return_h r where r.customer_id=:id order by r.return_date desc`,{id:cid});
      const pays=await q(`select p.pay_date,p.amount,p.payment_method,p.reference_no,p.narration
        from par_payment p where p.party_type='C' and p.party_id=:id order by p.pay_date desc`,{id:cid});
      res.json({sales,returns:rets,payments:pays});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.get('/api/suppliers/:id/statement', async (req,res)=>{
    try{
      const sid=req.params.id;
      const purs=await q(`select h.pur_no,h.pur_date,h.net_amount,h.paid_amount,h.due_amount,h.status
        from pur_header h where h.supplier_id=:id order by h.pur_date desc fetch first 100 rows only`,{id:sid});
      const pays=await q(`select p.pay_date,p.amount,p.payment_method,p.reference_no,p.narration
        from par_payment p where p.party_type='S' and p.party_id=:id order by p.pay_date desc`,{id:sid});
      res.json({purchases:purs,payments:pays});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  // record party payment
  app.post('/api/payments', async (req,res)=>{
    try{
      const b=req.body||{};
      if(!b.party_type||!['C','S'].includes(b.party_type)||!b.party_id) return res.status(400).json({error:'Valid party_type (C/S) and party_id required'});
      const amt=Number(b.amount);
      if(!isFinite(amt)||amt<=0) return res.status(400).json({error:'amount must be a positive number'});
      const method=(b.payment_method||'CASH').toUpperCase();
      const pm=await one(`select method_code from fin_payment_method where is_active='Y'
        and (upper(method_code)=:m or upper(method_name)=:m) fetch first 1 rows only`,{m:method});
      if(!pm) return res.status(400).json({error:`Unknown or inactive payment method: ${b.payment_method}`});
      // duplicate-submit guard: identical payment within 15 seconds is rejected
      const dup=await one(`select payment_id from par_payment
        where party_type=:pt and party_id=:pid and amount=:amt and payment_method=:pm
          and nvl(reference_no,'')=nvl(:ref,'') and created_date>systimestamp-interval '15' second
          and rownum=1`,{pt:b.party_type,pid:b.party_id,amt,pm:pm.method_code,ref:b.reference_no||null});
      if(dup) return res.status(409).json({error:'Duplicate payment detected. Please wait before retrying.'});
      const { pool } = await import('../db.js');
      const conn=await pool.getConnection();
      try{
        const ins=await conn.execute(`insert into par_payment(party_type,party_id,pay_date,amount,payment_method,account_id,reference_no,ref_type,ref_id,is_refund,narration,created_by)
          values(:pt,:pid,nvl(to_date(:pd,'YYYY-MM-DD'),systimestamp),:amt,nvl(:pm,'CASH'),:acct,:ref,:rt,:rid,nvl(:rf,'N'),:nar,:cb)
          returning payment_id into :pid2`,
          {pt:b.party_type,pid:b.party_id,pd:b.pay_date,amt,pm:pm.method_code,acct:b.account_id,ref:b.reference_no,rt:b.ref_type,rid:b.ref_id,rf:b.is_refund?'Y':'N',nar:b.narration,cb:'api',pid2:{dir:oracledb.BIND_OUT,type:oracledb.NUMBER}},{outFormat:oracledb.OUT_FORMAT_OBJECT});
        const payId=Number(ins.outBinds.pid2);
        // post balanced journal: customer receipt Dr cash/Cr AR ; supplier payment Dr AP/Cr cash
        const gl=await conn.execute(`select apharma.pkg_util.gl_account_for_method(:m) cash_acct, apharma.pkg_util.gl_account(:sub) party_acct from dual`,
          {m:pm.method_code,sub:b.party_type==='C'?'AR':'AP'},{outFormat:oracledb.OUT_FORMAT_OBJECT});
        const g=gl.rows[0];
        const lines = b.party_type==='C'
          ? [{account_id:g.CASH_ACCT,dr:amt,cr:0,narration:'Receipt from customer'},{account_id:g.PARTY_ACCT,dr:0,cr:amt,narration:'AR settlement'}]
          : [{account_id:g.PARTY_ACCT,dr:amt,cr:0,narration:'AP settlement'},{account_id:g.CASH_ACCT,dr:0,cr:amt,narration:'Payment to supplier'}];
        await conn.execute(`declare l_cl clob; l_j number;
          begin l_cl := :lines;
            l_j := apharma.pkg_finance.post_journal(systimestamp,:nar,'PARTY_PAYMENT',:rid,:ref,l_cl,:u);
            :j := l_j; end;`,
          {nar:`${b.party_type==='C'?'Customer receipt':'Supplier payment'} ${b.reference_no||''}`.trim(),rid:payId,ref:b.reference_no||null,lines:JSON.stringify(lines),u:'api',j:{dir:oracledb.BIND_OUT,type:oracledb.NUMBER}},{outFormat:oracledb.OUT_FORMAT_OBJECT});
        // allocate the payment FIFO across open documents so header
        // paid_amount/due_amount (and therefore supplier/customer dues) stay accurate
        const docs = b.party_type==='S'
          ? await conn.execute(`select pur_id id, due_amount due from pur_header
              where supplier_id=:pid and status='CONFIRMED' and due_amount>0
              order by pur_date, pur_id`,{pid:b.party_id},{outFormat:oracledb.OUT_FORMAT_OBJECT})
          : await conn.execute(`select sal_id id, due_amount due from sal_header
              where customer_id=:pid and status='CONFIRMED' and due_amount>0
              order by sale_date, sal_id`,{pid:b.party_id},{outFormat:oracledb.OUT_FORMAT_OBJECT});
        let rem=amt;
        for(const d of docs.rows){
          if(rem<=0.004) break;
          const alloc=Math.min(rem, Number(d.DUE));
          if(alloc<=0) continue;
          if(b.party_type==='S'){
            await conn.execute(`update pur_header set paid_amount=nvl(paid_amount,0)+:a, due_amount=due_amount-:a where pur_id=:id`,{a:alloc,id:d.ID});
            const { applyPaymentToManufacturers } = await import('./manuLedger.js');
            await applyPaymentToManufacturers(conn, Number(d.ID), alloc, 'PAY', payId, 'api');
          }
          else
            await conn.execute(`update sal_header set paid_amount=nvl(paid_amount,0)+:a, due_amount=due_amount-:a where sal_id=:id`,{a:alloc,id:d.ID});
          rem-=alloc;
        }
        await conn.commit();
      }catch(e){ await conn.rollback(); await conn.close(); throw e; }
      await conn.close();
      emitChange('payments'); res.json({ok:true});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
}
