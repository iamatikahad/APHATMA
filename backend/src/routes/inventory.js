import oracledb from 'oracledb';
import { friendlyError } from '../logger.js';
import { q, one } from '../db.js';

export function mountInventory(app){
  app.get('/api/inventory/stock', async (req,res)=>{
    try{
      const b={}; let sql=`select w.warehouse_id,w.warehouse_name,b.batch_id,b.batch_no,m.med_id,m.med_name,m.med_code,
        b.expiry_date,b.purchase_rate,b.sale_price,s.qty_on_hand,
        (select nvl(sum(s2.qty_on_hand),0) from inv_stock s2 where s2.batch_id=b.batch_id) batch_total
        from inv_stock s join inv_batch b on b.batch_id=s.batch_id
        join med_mst m on m.med_id=b.med_id join org_warehouse w on w.warehouse_id=s.warehouse_id
        where s.qty_on_hand<>0 and 1=1`;
      if(req.query.warehouse){sql+=` and s.warehouse_id=:w`;b.w=parseInt(req.query.warehouse);}
      if(req.query.q){sql+=` and (upper(m.med_name) like upper('%'||:q||'%') or upper(b.batch_no) like upper('%'||:q||'%'))`;b.q=req.query.q;}
      if(req.query.expiring){sql+=` and b.expiry_date<=trunc(systimestamp)+:days`;b.days=parseInt(req.query.expiring)||apharma_days();}
      function apharma_days(){return 90;}
      sql+=` order by b.expiry_date,m.med_name offset :off rows fetch next :lim rows only`;
      b.off=parseInt(req.query.offset)||0;b.lim=Math.min(parseInt(req.query.limit)||100,500);
      res.json({rows: await q(sql,b)});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.get('/api/inventory/valuation', async (req,res)=>{
    try{
      res.json({rows: await q(`select w.warehouse_name, count(distinct b.med_id) medicines, count(distinct b.batch_id) batches,
        sum(s.qty_on_hand) qty, sum(s.qty_on_hand*b.purchase_rate) value
        from inv_stock s join inv_batch b on b.batch_id=s.batch_id join org_warehouse w on w.warehouse_id=s.warehouse_id
        group by w.warehouse_name order by w.warehouse_name`)});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.get('/api/inventory/ledger', async (req,res)=>{
    try{
      const b={}; let sql=`select l.ledger_id,l.trans_date,l.trans_type,l.ref_type,l.ref_no,m.med_name,b.batch_no,w.warehouse_name,l.qty,l.rate,l.balance_qty,l.narration
        from inv_ledger l join med_mst m on m.med_id=l.med_id join inv_batch b on b.batch_id=l.batch_id
        join org_warehouse w on w.warehouse_id=l.warehouse_id where 1=1`;
      if(req.query.med){sql+=` and l.med_id=:m`;b.m=req.query.med;}
      if(req.query.from){sql+=` and l.trans_date>=to_date(:f,'YYYY-MM-DD')`;b.f=req.query.from;}
      if(req.query.to){sql+=` and l.trans_date<to_date(:t,'YYYY-MM-DD')+1`;b.t=req.query.to;}
      sql+=` order by l.ledger_id desc offset :off rows fetch next :lim rows only`;
      b.off=parseInt(req.query.offset)||0;b.lim=Math.min(parseInt(req.query.limit)||100,500);
      res.json({rows: await q(sql,b)});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.get('/api/inventory/expiry', async (req,res)=>{
    try{
      res.json({rows: await q(`select b.batch_id,b.batch_no,m.med_id,m.med_name,m.med_code,b.expiry_date,
        sum(s.qty_on_hand) qty,
        case when b.expiry_date<trunc(systimestamp) then 'EXPIRED'
             when b.expiry_date<=trunc(systimestamp)+apharma.pkg_util.near_expiry_days() then 'NEAR EXPIRY'
             else 'OK' end status
        from inv_batch b join med_mst m on m.med_id=b.med_id join inv_stock s on s.batch_id=b.batch_id
        where s.qty_on_hand>0 group by b.batch_id,b.batch_no,m.med_id,m.med_name,m.med_code,b.expiry_date
        order by b.expiry_date`)});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.get('/api/inventory/low-stock', async (req,res)=>{
    try{
      res.json({rows: await q(`select m.med_id,m.med_code,m.med_name,m.strength,m.reorder_level,
        sum(s.qty_on_hand) stock
        from med_mst m join inv_batch b on b.med_id=m.med_id join inv_stock s on s.batch_id=b.batch_id
        where m.status='A' and m.reorder_level>0 group by m.med_id,m.med_code,m.med_name,m.strength,m.reorder_level
        having sum(s.qty_on_hand)<=m.reorder_level order by stock`)});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  // adjustments
  app.get('/api/adjustments', async (req,res)=>{
    try{ res.json({rows: await q(`select * from inv_adjust_h order by adj_id desc fetch first 100 rows only`)}); }
    catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.post('/api/adjustments', async (req,res)=>{
    try{
      const b=req.body||{}; const items=b.items||[];
      if(!b.warehouse_id||!items.length) return res.status(400).json({error:'warehouse_id and items required'});
      const { pool } = await import('../db.js');
      const conn=await pool.getConnection();
      let adjId;
      try{
        const wh=await conn.execute(`select branch_id from org_warehouse where warehouse_id=:w`,[b.warehouse_id],{outFormat:oracledb.OUT_FORMAT_OBJECT});
        const branch=wh.rows[0]?wh.rows[0].BRANCH_ID:b.branch_id;
        const r=await conn.execute(`begin insert into inv_adjust_h(adj_no,adj_date,branch_id,warehouse_id,adj_type,to_warehouse_id,reason,status,created_by)
          values(apharma.pkg_util.next_doc_no('ADJ'),nvl(to_date(:ad,'YYYY-MM-DD'),systimestamp),:br,:w,:t,:tw,:r,'DRAFT',:cb)
          returning adj_id into :rid; end;`,
          {ad:b.adj_date,br:branch,w:b.warehouse_id,t:b.adj_type||'ADJUST',tw:b.to_warehouse_id,r:b.reason,cb:'api',rid:{dir:oracledb.BIND_OUT,type:oracledb.NUMBER}},
          {outFormat:oracledb.OUT_FORMAT_OBJECT});
        adjId=r.outBinds.rid;
        for(const it of items){
          await conn.execute(`insert into inv_adjust_d(adj_id,med_id,batch_id,qty,rate) values(:a,:m,:b,:q,:r)`,
            {a:adjId,m:it.med_id,b:it.batch_id,q:it.qty,r:it.rate||0});
        }
        await conn.execute(`begin apharma.pkg_inventory.post_adjustment(:id,:u); end;`,{id:adjId,u:'api'});
        await conn.commit();
      }catch(e){ await conn.rollback(); await conn.close(); throw e; }
      await conn.close(); res.json({ok:true,adj_id:adjId});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
}
