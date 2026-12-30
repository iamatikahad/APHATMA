import oracledb from 'oracledb';
import { friendlyError } from '../logger.js';
import { q, one } from '../db.js';
import { emitChange } from '../sse.js';

export function mountPurchases(app){
  app.get('/api/purchases', async (req,res)=>{
    try{
      const b={}; let sql=`select h.pur_id,h.pur_no,s.supplier_name,h.pur_date,h.status,h.total_amount,h.net_amount,h.paid_amount,h.due_amount,h.grn_no,
        case when nvl(h.paid_amount,0)<=0 then 'Due'
             when nvl(h.paid_amount,0) < nvl(h.net_amount,0)-0.004 then 'Partial'
             else 'Paid' end pay_status
        from pur_header h left join par_supplier s on s.supplier_id=h.supplier_id where 1=1`;
      if(req.query.status){sql+=` and h.status=:st`;b.st=req.query.status;}
      if(req.query.from){sql+=` and h.pur_date>=to_date(:f,'YYYY-MM-DD')`;b.f=req.query.from;}
      if(req.query.to){sql+=` and h.pur_date<to_date(:t,'YYYY-MM-DD')+1`;b.t=req.query.to;}
      sql+=` order by h.pur_id desc offset :off rows fetch next :lim rows only`;
      b.off=parseInt(req.query.offset)||0;b.lim=Math.min(parseInt(req.query.limit)||50,200);
      res.json({rows: await q(sql,b)});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.get('/api/purchases/:id', async (req,res)=>{
    try{
      const h=await one(`select h.*, s.supplier_name, w.warehouse_name from pur_header h
        left join par_supplier s on s.supplier_id=h.supplier_id left join org_warehouse w on w.warehouse_id=h.warehouse_id
        where h.pur_id=:id`,{id:req.params.id});
      const d=await q(`select d.*, m.med_name, m.med_code from pur_detail d join med_mst m on m.med_id=d.med_id where d.pur_id=:id`,{id:req.params.id});
      const pays=await q(`select * from par_payment where ref_type='PURCHASE' and ref_id=:id`,{id:req.params.id});
      res.json({header:h,lines:d,payments:pays});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  // create draft purchase with lines then confirm
  app.post('/api/purchases', async (req,res)=>{
    try{
      const b=req.body||{}; const items=b.items||[];
      if(!b.supplier_id||!b.warehouse_id||!items.length) return res.status(400).json({error:'supplier_id, warehouse_id, items required'});
      for(const it of items){
        if(!it.med_id || !(Number(it.qty)>0)) return res.status(400).json({error:'Each item needs a medicine and quantity > 0'});
        if(it.rate!=null && !(Number(it.rate)>=0)) return res.status(400).json({error:'Purchase rate cannot be negative'});
        if(it.discount!=null && Number(it.discount)<0) return res.status(400).json({error:'Discount cannot be negative'});
        if(it.tax!=null && Number(it.tax)<0) return res.status(400).json({error:'Tax cannot be negative'});
        if(!it.batch_no || !String(it.batch_no).trim()) return res.status(400).json({error:'Batch number is required for every item'});
        if(!it.expiry_date) return res.status(400).json({error:'Expiry date is required for every item'});
      }
      const { pool } = await import('../db.js');
      const conn=await pool.getConnection();
      let purId;
      try{
        const wh=await conn.execute(`select branch_id from org_warehouse where warehouse_id=:w`,[b.warehouse_id],{outFormat:oracledb.OUT_FORMAT_OBJECT});
        const branch=wh.rows[0].BRANCH_ID;
        const ins=await conn.execute(
          `begin insert into pur_header(pur_no,supplier_id,branch_id,warehouse_id,pur_date,status,discount_type,discount_value,notes,created_by)
           values(apharma.pkg_util.next_doc_no('PURCHASE'),:s,:br,:w,nvl(to_date(:pd,'YYYY-MM-DD'),systimestamp),'DRAFT',:dt,nvl(:dv,0),:n,:cb)
           returning pur_id into :rid; end;`,
          {s:b.supplier_id,br:branch,w:b.warehouse_id,pd:b.pur_date,dt:b.discount_type||'NONE',dv:b.discount_value,n:b.notes,cb:'api',rid:{dir:oracledb.BIND_OUT,type:oracledb.NUMBER}},
          {outFormat:oracledb.OUT_FORMAT_OBJECT});
        purId=ins.outBinds.rid;
        for(const it of items){
          await conn.execute(`insert into pur_detail(pur_id,med_id,batch_no,expiry_date,mfg_date,qty,purchase_rate,discount,tax,amount)
            values(:p,:m,:bn,to_date(:ed,'YYYY-MM-DD'),to_date(:md,'YYYY-MM-DD'),:q,:r,nvl(:d,0),nvl(:t,0),:q*:r-nvl(:d,0)+nvl(:t,0))`,
            {p:purId,m:it.med_id,bn:it.batch_no,ed:it.expiry_date,md:it.mfg_date,q:it.qty,r:it.rate,d:it.discount,t:it.tax});
        }
        await conn.commit();
      }catch(e){ await conn.rollback(); await conn.close(); throw e; }
      await conn.close();
      emitChange('purchases');
      res.json({ok:true,pur_id:purId});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
  app.post('/api/purchases/:id/confirm', async (req,res)=>{
    try{
      const b=req.body||{};
      const pays=JSON.stringify((b.payments||[]).map(p=>({method:p.method||p.payment_method,amount:p.amount})));
      const { pool } = await import('../db.js');
      const conn=await pool.getConnection();
      try{
        await conn.execute(`begin apharma.pkg_purchase.confirm_purchase(:id,:pay,:u); end;`,
          {id:req.params.id,pay:pays,u:'api'});
        const { recordPurchaseLedger } = await import('./manuLedger.js');
        await recordPurchaseLedger(conn, Number(req.params.id), 'api');
        await conn.commit();
      }catch(e){ await conn.rollback(); await conn.close(); throw e; }
      await conn.close();
      emitChange('purchases');
      res.json({ok:true});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
  app.post('/api/purchases/:id/cancel', async (req,res)=>{
    try{
      const { pool } = await import('../db.js');
      const conn=await pool.getConnection();
      try{ await conn.execute(`begin apharma.pkg_purchase.cancel_purchase(:id,:u); end;`,{id:req.params.id,u:'api'}); await conn.commit(); }
      catch(e){ await conn.rollback(); await conn.close(); throw e; }
      await conn.close(); emitChange('purchases'); res.json({ok:true});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
  // purchase return
  app.post('/api/purchases/:id/return', async (req,res)=>{
    try{
      const b=req.body||{}; const items=JSON.stringify(b.items||[]);
      const { pool } = await import('../db.js');
      const conn=await pool.getConnection();
      let retId;
      try{
        const r=await conn.execute(`begin :o := apharma.pkg_purchase.purchase_return(:id,:items,:reason,:method,:u); end;`,
          {id:req.params.id,items,reason:b.reason||null,method:b.refund_method||'CASH',u:'api',
           o:{dir:oracledb.BIND_OUT,type:oracledb.NUMBER}},{outFormat:oracledb.OUT_FORMAT_OBJECT});
        retId=r.outBinds.o;
        await conn.commit();
      }catch(e){ await conn.rollback(); await conn.close(); throw e; }
      await conn.close(); emitChange('purchases'); res.json({ok:true,return_id:retId});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
  app.get('/api/purchase-returns', async (req,res)=>{
    try{ res.json({rows: await q(`select * from pur_return_h order by pret_id desc fetch first 100 rows only`)}); }
    catch(e){res.status(500).json({error:friendlyError(e)});}
  });
}
