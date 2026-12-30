import oracledb from 'oracledb';
import { friendlyError } from '../logger.js';
import { q, one } from '../db.js';
import { emitChange } from '../sse.js';

async function callPkg(conn, sql, binds){
  try{
    const r = await conn.execute(sql, binds, {outFormat: oracledb.OUT_FORMAT_OBJECT});
    await conn.commit();
    return r.outBinds;
  }catch(e){ await conn.rollback(); throw e; }
}

export function mountSales(app){
  app.get('/api/sales', async (req,res)=>{
    try{
      const b={}; let sql=`select h.sal_id,h.inv_no,nvl(h.cust_name,c.customer_name) customer_name,h.sale_date,h.status,h.subtotal,h.discount_type,h.discount_value,h.discount_amt,h.net_amount,h.paid_amount,h.change_amount,h.due_amount,h.payment_method,u.full_name cashier
        from sal_header h left join par_customer c on c.customer_id=h.customer_id left join sec_user u on u.user_id=h.cashier_id where 1=1`;
      if(req.query.status){sql+=` and h.status=:st`;b.st=req.query.status;}
      if(req.query.from){sql+=` and h.sale_date>=to_date(:f,'YYYY-MM-DD')`;b.f=req.query.from;}
      if(req.query.to){sql+=` and h.sale_date<to_date(:t,'YYYY-MM-DD')+1`;b.t=req.query.to;}
      sql+=` order by h.sal_id desc offset :off rows fetch next :lim rows only`;
      b.off=parseInt(req.query.offset)||0;b.lim=Math.min(parseInt(req.query.limit)||50,200);
      res.json({rows: await q(sql,b)});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.get('/api/sales/:id', async (req,res)=>{
    try{
      const h=await one(`select h.*, nvl(h.cust_name,c.customer_name) customer_name, nvl(h.cust_phone,c.phone) cust_phone, w.warehouse_name, b.branch_name, co.company_name, co.address company_address, co.phone company_phone, co.email company_email, co.website company_website, co.tax_id company_tax_id, co.footer_message, u.full_name cashier_name
        from sal_header h left join par_customer c on c.customer_id=h.customer_id
        left join org_warehouse w on w.warehouse_id=h.warehouse_id
        left join org_branch b on b.branch_id=h.branch_id
        left join org_company co on co.company_id=apharma.pkg_util.company_id()
        left join sec_user u on u.user_id=h.cashier_id
        where h.sal_id=:id`,{id:req.params.id});
      const d=await q(`select d.sal_dtl_id,d.med_id,m.med_name,m.med_code,d.batch_no,d.expiry_date,d.qty,d.rate,d.amount
        from sal_detail d join med_mst m on m.med_id=d.med_id where d.sal_id=:id`,{id:req.params.id});
      const pays=await q(`select * from sal_payment where sal_id=:id order by pay_seq`,{id:req.params.id});
      res.json({header:h,lines:d,payments:pays});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.get('/api/invoices/:inv', async (req,res)=>{
    try{
      const h=await one(`select sal_id from sal_header where inv_no=:i`,{i:req.params.inv});
      if(!h) return res.status(404).json({error:'Invoice not found'});
      req.params.id=h.sal_id;
      // reuse detail fetch inline
      const hh=await one(`select h.*, nvl(h.cust_name,c.customer_name) customer_name, nvl(h.cust_phone,c.phone) cust_phone, w.warehouse_name, b.branch_name, co.company_name, co.address company_address, co.phone company_phone, co.email company_email, co.website company_website, co.tax_id company_tax_id, co.footer_message, co.invoice_prefix, u.full_name cashier_name
        from sal_header h left join par_customer c on c.customer_id=h.customer_id
        left join org_warehouse w on w.warehouse_id=h.warehouse_id
        left join org_branch b on b.branch_id=h.branch_id
        left join org_company co on co.company_id=apharma.pkg_util.company_id()
        left join sec_user u on u.user_id=h.cashier_id
        where h.sal_id=:id`,{id:h.sal_id});
      const d=await q(`select d.sal_dtl_id,d.med_id,m.med_name,m.med_code,d.batch_no,d.qty,d.rate,d.amount
        from sal_detail d join med_mst m on m.med_id=d.med_id where d.sal_id=:id`,{id:h.sal_id});
      const pays=await q(`select * from sal_payment where sal_id=:id order by pay_seq`,{id:h.sal_id});
      res.json({header:hh,lines:d,payments:pays});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.post('/api/sales', async (req,res)=>{
    try{
      const b=req.body||{};
      // walk-in customer: if no customer_id but a phone was typed, match a member by phone
      let custId=b.customer_id||null;
      const custPhone=(b.customer_phone||'').replace(/\D/g,'');
      if(!custId && custPhone.length>=6){
        const m=await one(`select customer_id from par_customer where status='A'
          and regexp_replace(phone,'[^0-9]','')=:p order by customer_id fetch first 1 rows only`,{p:custPhone});
        if(m) custId=m.customer_id;
      }
      const payload={
        branch_id:b.branch_id, warehouse_id:b.warehouse_id, customer_id:custId,
        customer_name:b.customer_name||null, customer_phone:b.customer_phone||null,
        cashier_id:b.cashier_id ?? req.user?.uid, discount_type:b.discount_type||'NONE',
        discount_value:b.discount_value||0, notes:b.notes,
        items:(b.items||[]).map(i=>({med_id:i.med_id,qty:i.qty,rate:i.rate})),
        payments:(b.payments||[]).map(p=>({method:p.method||p.payment_method,amount:p.amount}))
      };
      const { pool } = await import('../db.js');
      const conn=await pool.getConnection();
      let inv;
      try{
        const ob=await callPkg(conn,`begin :o := apharma.pkg_sales.post_sale(:p,:u); end;`,
          {p:JSON.stringify(payload),u:'api',o:{dir:oracledb.BIND_OUT,type:oracledb.VARCHAR2,size:4000}});
        inv=ob.o;
      }finally{ await conn.close(); }
      emitChange('sales');
      res.json({ok:true,invoice:inv});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
  app.post('/api/sales/:id/cancel', async (req,res)=>{
    try{
      const { pool } = await import('../db.js');
      const conn=await pool.getConnection();
      try{ await callPkg(conn,`begin apharma.pkg_sales.cancel_sale(:id,:u,:r); end;`,{id:req.params.id,u:'api',r:req.body?.reason||null}); }
      finally{ await conn.close(); }
      emitChange('sales');
      res.json({ok:true});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
  app.post('/api/sales/:id/return', async (req,res)=>{
    try{
      const b=req.body||{};
      const { pool } = await import('../db.js');
      const conn=await pool.getConnection();
      let rid;
      try{
        const ob=await callPkg(conn,`begin :o := apharma.pkg_sales.sales_return(:id,:items,:method,:reason,:u); end;`,
          {id:req.params.id,items:JSON.stringify(b.items||[]),method:b.refund_method||'CASH',reason:b.reason||null,u:'api',
           o:{dir:oracledb.BIND_OUT,type:oracledb.NUMBER}});
        rid=ob.o;
      }finally{ await conn.close(); }
      emitChange('sales');
      res.json({ok:true,return_id:rid});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
  app.get('/api/sales-returns', async (req,res)=>{
    try{ res.json({rows: await q(`select * from sal_return_h order by sret_id desc fetch first 100 rows only`)}); }
    catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.get('/api/sales/:id/returnable', async (req,res)=>{
    try{
      res.json({rows: await q(`select d.sal_dtl_id,d.med_id,m.med_name,d.batch_no,d.qty,d.rate,d.amount,
        d.qty - nvl((select sum(rd.qty) from sal_return_d rd join sal_return_h rh on rh.sret_id=rd.sret_id
          where rd.sal_dtl_id=d.sal_dtl_id and rh.status<>'CANCELLED'),0) returnable
        from sal_detail d join med_mst m on m.med_id=d.med_id where d.sal_id=:id order by d.sal_dtl_id`,{id:req.params.id})});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
}
