import { q, one } from '../db.js';
import { friendlyError } from '../logger.js';
import oracledb from 'oracledb';
import { mountCrud } from '../crud.js';

const S = "status='A'";

export function mountRoutes(app) {
  // ---------- masters ----------
  mountCrud(app,'/api/branches','org_branch',{pk:'BRANCH_ID',pkName:'branch_id',cols:['branch_id','branch_code','branch_name','address','phone','email','is_head','status'],order:'branch_name',searchCols:['branch_code','branch_name','phone'],uniqueCols:[{col:'branch_code',label:'branch code'}],softStatus:{col:'status',val:'I'}});
  mountCrud(app,'/api/warehouses','org_warehouse',{pk:'WAREHOUSE_ID',pkName:'warehouse_id',cols:['warehouse_id','branch_id','warehouse_code','warehouse_name','is_default','status'],order:'warehouse_name',searchCols:['warehouse_code','warehouse_name'],uniqueCols:[{col:'warehouse_code',label:'warehouse code'}],softStatus:{col:'status',val:'I'}});
  mountCrud(app,'/api/manufacturers','med_manufacturer',{pk:'MANUFACTURER_ID',pkName:'manufacturer_id',cols:['manufacturer_id','manufacturer_name','contact_person','phone','email','address','status'],order:'manufacturer_name',searchCols:['manufacturer_name','contact_person'],uniqueCols:[{col:'manufacturer_name',label:'manufacturer name'}],softStatus:{col:'status',val:'I'}});
  mountCrud(app,'/api/categories','med_category',{pk:'CATEGORY_ID',pkName:'category_id',cols:['category_id','category_name','description','status'],order:'category_name',searchCols:['category_name'],uniqueCols:[{col:'category_name',label:'category name'}],softStatus:{col:'status',val:'I'}});
  mountCrud(app,'/api/dosage-forms','med_dosage_form',{pk:'DOSAGE_FORM_ID',pkName:'dosage_form_id',cols:['dosage_form_id','dosage_form','description'],order:'dosage_form',searchCols:['dosage_form'],uniqueCols:[{col:'dosage_form',label:'dosage form'}]});
  mountCrud(app,'/api/units','med_unit',{pk:'UNIT_ID',pkName:'unit_id',cols:['unit_id','unit_name','description'],order:'unit_name',searchCols:['unit_name'],uniqueCols:[{col:'unit_name',label:'unit name'}]});
  mountCrud(app,'/api/expense-categories','fin_expense_category',{pk:'EXP_CAT_ID',pkName:'exp_cat_id',cols:['exp_cat_id','cat_name','gl_account_id','status'],order:'cat_name',searchCols:['cat_name'],uniqueCols:[{col:'cat_name',label:'category name'}],softStatus:{col:'status',val:'I'}});
  mountCrud(app,'/api/accounts','fin_account',{pk:'ACCOUNT_ID',pkName:'account_id',cols:['account_id','account_code','account_name','account_type','sub_type','is_group','status'],order:'account_code',searchCols:['account_code','account_name'],softStatus:{col:'status',val:'I'}});

  // ---------- medicines ----------
  app.get('/api/medicines', async (req,res)=>{
    try{
      const b={};
      // sellable stock: on-hand in non-expired batches; optionally scoped to one warehouse
      const whSql = req.query.warehouse ? ' and s.warehouse_id=:wh' : '';
      if(req.query.warehouse) b.wh=parseInt(req.query.warehouse);
      let sql=`select m.med_id,m.med_code,m.barcode,m.med_name,m.generic_name,gg.generic_name generic_master,gg.generic_id,m.strength,
        mf.manufacturer_name, c.category_name, df.dosage_form, u.unit_name,
        m.purchase_price,m.sale_price,m.reorder_level,m.status,
        (select nvl(sum(s.qty_on_hand),0) from inv_stock s join inv_batch bt on bt.batch_id=s.batch_id
          where bt.med_id=m.med_id and bt.expiry_date>=trunc(sysdate)${whSql}) stock
        from med_mst m
        left join med_manufacturer mf on mf.manufacturer_id=m.manufacturer_id
        left join med_category c on c.category_id=m.category_id
        left join med_dosage_form df on df.dosage_form_id=m.dosage_form_id
        left join med_unit u on u.unit_id=m.unit_id
        left join med_generic gg on gg.generic_id=m.generic_id
        where 1=1`;
      const st=(req.query.status||'A').toUpperCase();
      if(st==='ALL') { /* no status filter */ }
      else if(st==='I') { sql+=` and m.status='I'`; }
      else { sql+=` and m.status='A'`; }
      if(req.query.q){
        // multi-word any-order search: every token must appear in the
        // combined searchable text (name, generic, mfr, code, barcode, strength)
        const terms=String(req.query.q).toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];
        if(terms.length){
          const hay=`upper(nvl(m.med_name,'')||' '||nvl(m.generic_name,'')||' '||nvl(gg.generic_name,'')||' '||nvl(mf.manufacturer_name,'')||' '||nvl(m.med_code,'')||' '||nvl(m.barcode,'')||' '||nvl(m.strength,''))`;
          sql+=` and (${terms.map((_,i)=>{b['q'+i]=terms[i];return `instr(${hay},upper(:q${i}))>0`;}).join(' and ')})`;
        }
      }
      if(req.query.category) { sql+=` and m.category_id=:cat`; b.cat=req.query.category; }
      sql+=` order by m.med_name offset :off rows fetch next :lim rows only`;
      b.off=parseInt(req.query.offset)||0; b.lim=Math.min(parseInt(req.query.limit)||50,200);
      res.json({rows: await q(sql,b)});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.get('/api/medicines/:id', async (req,res)=>{
    try{ res.json({row: await one(`select * from med_mst where med_id=:id`,{id:req.params.id})}); }
    catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.post('/api/medicines', async (req,res)=>{
    try{
      const b=req.body||{};
      if(!b.med_name || !b.med_code) return res.status(400).json({error:'Medicine name and code are required'});
      for(const p of ['purchase_price','sale_price','reorder_level'])
        if(b[p]!==undefined && Number(b[p])<0) return res.status(400).json({error:`${p} cannot be negative`});
      const dup=await one(`select med_id from med_mst where med_code=:c or (:bc is not null and barcode=:bc)`,{c:b.med_code,bc:b.barcode||null});
      if(dup) return res.status(409).json({error:'Medicine code or barcode already exists'});
      // same name + manufacturer + strength + dosage form = duplicate product
      const dupProd=await one(`select med_id from med_mst where upper(med_name)=upper(:n)
        and nvl(manufacturer_id,-1)=nvl(:m,-1) and nvl(strength,'')=nvl(:s,'')
        and nvl(dosage_form_id,-1)=nvl(:d,-1)`,
        {n:b.med_name,m:b.manufacturer_id||null,s:b.strength||'',d:b.dosage_form_id||null});
      if(dupProd) return res.status(409).json({error:'A medicine with this name, manufacturer, strength and dosage form already exists'});
      const { pool } = await import('../db.js');
      const conn = await pool.getConnection();
      let rid;
      try{
        const res2 = await conn.execute(
          `begin insert into med_mst(med_code,barcode,med_name,generic_name,generic_id,manufacturer_id,category_id,strength,dosage_form_id,unit_id,purchase_price,sale_price,reorder_level,description,status,created_by)
           values(:med_code,:barcode,:med_name,:generic_name,:generic_id,:manufacturer_id,:category_id,:strength,:dosage_form_id,:unit_id,:purchase_price,:sale_price,:reorder_level,:description,nvl(:status,'A'),:cb)
           returning med_id into :rid; end;`,
          {med_code:b.med_code,barcode:b.barcode||null,med_name:b.med_name,generic_name:b.generic_name||null,
           generic_id:b.generic_id||null,manufacturer_id:b.manufacturer_id||null,category_id:b.category_id||null,
           strength:b.strength||null,dosage_form_id:b.dosage_form_id||null,unit_id:b.unit_id||null,
           purchase_price:b.purchase_price===''||b.purchase_price==null?0:b.purchase_price,
           sale_price:b.sale_price===''||b.sale_price==null?0:b.sale_price,
           reorder_level:b.reorder_level===''||b.reorder_level==null?0:b.reorder_level,
           description:b.description||null,status:b.status||'A',cb:'api',
           rid:{dir:oracledb.BIND_OUT,type:oracledb.NUMBER}});
        rid = res2.outBinds.rid;
        await conn.commit();
      } finally { await conn.close(); }
      res.json({ok:true,id:rid});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
  app.put('/api/medicines/:id', async (req,res)=>{
    try{
      const b=req.body||{};
      for(const p of ['purchase_price','sale_price','reorder_level'])
        if(b[p]!==undefined && Number(b[p])<0) return res.status(400).json({error:`${p} cannot be negative`});
      if(b.med_code||b.barcode){
        const dup=await one(`select med_id from med_mst where med_id<>:id and (med_code=:c or (:bc is not null and barcode=:bc))`,
          {id:req.params.id,c:b.med_code||'',bc:b.barcode||null});
        if(dup) return res.status(409).json({error:'Medicine code or barcode already exists'});
      }
      const sets=['med_code','barcode','med_name','generic_name','generic_id','manufacturer_id','category_id','strength','dosage_form_id','unit_id','purchase_price','sale_price','reorder_level','description','status'];
      const use=sets.filter(c=>b[c]!==undefined);
      if(!use.length) return res.status(400).json({error:'No fields'});
      const numCols=['purchase_price','sale_price','reorder_level'];
      const binds={id:req.params.id};
      for(const c of use) binds[c]=b[c]===''?(numCols.includes(c)?0:null):b[c];
      await q(`update med_mst set ${use.map(c=>`${c}=:${c}`).join(',')}, updated_date=systimestamp where med_id=:id`,binds);
      res.json({ok:true});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
  app.delete('/api/medicines/:id', async (req,res)=>{
    try{ await q(`update med_mst set status='I' where med_id=:id`,{id:req.params.id}); res.json({ok:true}); }
    catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  // medicine stock detail (batches)
  mountParties(app); mountPurchases(app); mountSales(app); mountInventory(app);
  mountExpenses(app); mountFinance(app); mountReports(app); mountAdmin(app); mountMasters2(app);
  mountAccounting(app); mountHr(app); mountManuLedger(app);

  app.get('/api/medicines/:id/stock', async (req,res)=>{
    try{
      res.json({rows: await q(`select b.batch_id,b.batch_no,b.expiry_date,b.mfg_date,b.purchase_rate,b.sale_price,b.received_qty,
        s.warehouse_id,w.warehouse_name,s.qty_on_hand
        from inv_batch b join inv_stock s on s.batch_id=b.batch_id
        join org_warehouse w on w.warehouse_id=s.warehouse_id
        where b.med_id=:id order by b.expiry_date`,{id:req.params.id})});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
}

import { mountParties } from './parties.js';
import { mountPurchases } from './purchases.js';
import { mountSales } from './sales.js';
import { mountInventory } from './inventory.js';
import { mountExpenses } from './expenses.js';
import { mountFinance } from './finance.js';
import { mountReports } from './reports.js';
import { mountAdmin } from './admin.js';
import { mountMasters2 } from './masters2.js';
import { mountAccounting } from './accounting.js';
import { mountHr } from './hr.js';
import { mountManuLedger } from './manuLedger.js';
