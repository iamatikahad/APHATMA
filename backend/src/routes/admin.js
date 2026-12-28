import oracledb from 'oracledb';
import { friendlyError } from '../logger.js';
import { q, one } from '../db.js';
import { mountCrud } from '../crud.js';
import { hashPassword, revokeUserSessions, auditLog } from '../auth.js';

const isAdmin = req => req.user?.r === 'ADMIN';
const needAdmin = (req,res)=>{ if(!isAdmin(req)) { res.status(403).json({error:'Administrator role required'}); return false; } return true; };
const USERNAME_RE = /^[A-Za-z0-9_.\-]{3,30}$/;
const passwordPolicy = p => typeof p === 'string' && p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p);
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// refuse to deactivate/demote the last remaining active ADMIN
async function lastActiveAdminGuard(targetUserId, changes) {
  const t = await one(`select u.is_active, r.role_name from sec_user u join sec_role r on r.role_id=u.role_id where u.user_id=:id`, { id: targetUserId });
  if (!t) return 'User not found';
  if (t.role_name !== 'ADMIN' || t.is_active !== 'Y') return null; // target isn't an active admin — safe
  const newActive = changes.is_active !== undefined ? changes.is_active : 'Y';
  let newRole = 'ADMIN';
  if (changes.role_id !== undefined) {
    const r = await one(`select role_name from sec_role where role_id=:r`, { r: changes.role_id });
    if (!r) return 'Invalid role';
    newRole = r.role_name;
  }
  if (newActive === 'Y' && newRole === 'ADMIN') return null; // stays an active admin
  const others = await one(`select count(*) c from sec_user u join sec_role r on r.role_id=u.role_id
    where r.role_name='ADMIN' and u.is_active='Y' and u.user_id<>:id`, { id: targetUserId });
  if (Number(others.c) === 0) return 'Cannot deactivate or demote the last active Administrator account';
  return null;
}

export function mountAdmin(app){
  app.get('/api/dashboard', async (req,res)=>{
    try{
      const k=await one(`select
        (select nvl(sum(net_amount),0) from sal_header where status='CONFIRMED' and trunc(sale_date)=trunc(systimestamp)) sales_today,
        (select nvl(sum(net_amount),0) from pur_header where status='CONFIRMED' and trunc(pur_date)=trunc(systimestamp)) purch_today,
        (select nvl(sum(amount),0) from fin_expense where trunc(exp_date)=trunc(systimestamp)) exp_today,
        (select nvl(sum(s.qty_on_hand*b.purchase_rate),0) from inv_stock s join inv_batch b on b.batch_id=s.batch_id) inv_value,
        (select count(*) from med_mst where status='A') med_count,
        (select nvl(sum(due_amount),0) from sal_header where status='CONFIRMED' and due_amount>0) cust_due,
        (select nvl(sum(due_amount),0) from pur_header where status='CONFIRMED' and due_amount>0) supp_due from dual`);
      const profit=await one(`select nvl(sum(h.net_amount),0) revenue from sal_header h where h.status='CONFIRMED' and trunc(h.sale_date)=trunc(systimestamp)`);
      // real COGS: Dr to COGS GL account posted by sales today (net of any return reversals)
      const cogs=await one(`select nvl(sum(l.dr_amount-l.cr_amount),0) c from fin_journal_d l
        join fin_journal_h h on h.je_id=l.je_id and h.status='POSTED'
        join fin_account a on a.account_id=l.account_id
        where a.sub_type='COGS' and trunc(h.je_date)=trunc(systimestamp)`);
      profit.p = (profit.revenue||0) - (cogs.c||0);
      const low=await one(`select count(*) c from (select m.med_id from med_mst m join inv_batch b on b.med_id=m.med_id join inv_stock s on s.batch_id=b.batch_id where m.status='A' and m.reorder_level>0 group by m.med_id,m.reorder_level having sum(s.qty_on_hand)<=m.reorder_level)`);
      const expd=await one(`select count(*) c from inv_batch b join inv_stock s on s.batch_id=b.batch_id where b.expiry_date<trunc(systimestamp) and s.qty_on_hand>0`);
      const near=await one(`select count(*) c from inv_batch b join inv_stock s on s.batch_id=b.batch_id where b.expiry_date between trunc(systimestamp) and trunc(systimestamp)+apharma.pkg_util.near_expiry_days() and s.qty_on_hand>0`);
      const daily=await q(`select trunc(sale_date) d, sum(net_amount) v from sal_header where status='CONFIRMED' and sale_date>=trunc(systimestamp)-29 group by trunc(sale_date) order by 1`);
      const monthly=await q(`select to_char(trunc(sale_date,'MM'),'YYYY-MM') m, sum(net_amount) v from sal_header where status='CONFIRMED' and sale_date>=add_months(trunc(systimestamp,'MM'),-11) group by trunc(sale_date,'MM') order by 1`);
      const recentSales=await q(`select sal_id,inv_no,customer_id,sale_date,net_amount,status from sal_header where status='CONFIRMED' order by sal_id desc fetch first 8 rows only`);
      const recentPurch=await q(`select pur_id,pur_no,supplier_id,pur_date,net_amount,status from pur_header where status='CONFIRMED' order by pur_id desc fetch first 8 rows only`);
      const fin=await one(`select
        nvl(sum(case when a.account_type in ('INCOME','EXPENSE') and h.ref_type<>'FY_CLOSE' and trunc(h.je_date)=trunc(systimestamp) then l.cr_amount-l.dr_amount else 0 end),0) np_today,
        nvl(sum(case when a.account_type in ('INCOME','EXPENSE') and h.ref_type<>'FY_CLOSE' and h.je_date>=trunc(systimestamp,'MM') then l.cr_amount-l.dr_amount else 0 end),0) np_month,
        nvl(sum(case when a.account_type in ('INCOME','EXPENSE') and h.ref_type<>'FY_CLOSE' and h.je_date>=trunc(systimestamp,'YYYY') then l.cr_amount-l.dr_amount else 0 end),0) np_ytd,
        nvl(sum(case when a.sub_type='CASH' then l.dr_amount-l.cr_amount else 0 end),0) cash_bal,
        nvl(sum(case when a.sub_type in ('BANK','CARD','MOBILE') then l.dr_amount-l.cr_amount else 0 end),0) bank_bal
        from fin_journal_d l join fin_journal_h h on h.je_id=l.je_id and h.status='POSTED'
        join fin_account a on a.account_id=l.account_id`);
      res.json({kpis:{...k,profit_today:profit.p,low_stock:low.c,expired:expd.c,near_expiry:near.c,
        net_profit_today:fin.np_today,net_profit_month:fin.np_month,net_profit_ytd:fin.np_ytd,
        cash_balance:fin.cash_bal,bank_balance:fin.bank_bal},daily,monthly,recentSales,recentPurch});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });

  app.get('/api/company', async (req,res)=>{ try{ res.json({row: await one(`select company_id,company_name,legal_name,logo_mime_type,address,phone,email,website,tax_id,business_reg_no,trade_license_no,country,time_zone,currency_code,currency_symbol,invoice_prefix,purchase_prefix,return_prefix,footer_message,near_expiry_days,low_stock_default,status from org_company where company_id=apharma.pkg_util.company_id()`)}); }catch(e){res.status(500).json({error:friendlyError(e)});} });
  app.get('/api/company/logo', async (req,res)=>{
    try{
      const { pool } = await import('../db.js');
      const conn=await pool.getConnection();
      try{
        const r=await conn.execute(`select logo_blob, logo_mime_type from org_company
          where company_id=apharma.pkg_util.company_id() and dbms_lob.getlength(logo_blob)>0`,[],{outFormat:oracledb.OUT_FORMAT_OBJECT});
        if(!r.rows.length){ await conn.close(); return res.status(404).json({error:'No logo'}); }
        const row=r.rows[0];
        const buf=Buffer.from(await row.LOGO_BLOB.getData());
        res.set('Content-Type', row.LOGO_MIME_TYPE||'image/png');
        res.set('Cache-Control','private, max-age=300');
        res.send(buf);
      }finally{ try{ await conn.close(); }catch(_){} }
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.put('/api/company', async (req,res)=>{
    try{
      if(!needAdmin(req,res)) return;
      const b=req.body||{};
      const sets=['company_name','legal_name','address','phone','email','website','tax_id','business_reg_no','trade_license_no','country','time_zone','currency_code','currency_symbol','invoice_prefix','purchase_prefix','return_prefix','footer_message','near_expiry_days','low_stock_default'];
      const use=sets.filter(c=>b[c]!==undefined);
      if(!use.length) return res.status(400).json({error:'No fields'});
      if(b.email!==undefined && b.email!=='' && !EMAIL_RE.test(String(b.email))) return res.status(400).json({error:'Invalid email address'});
      if(b.currency_code!==undefined && !/^[A-Za-z]{3}$/.test(String(b.currency_code))) return res.status(400).json({error:'Currency code must be a 3-letter ISO code (e.g. BDT)'});
      for(const c of ['near_expiry_days','low_stock_default'])
        if(b[c]!==undefined && (isNaN(Number(b[c])) || Number(b[c])<0)) return res.status(400).json({error:`${c} must be a non-negative number`});
      const cid=(await one(`select apharma.pkg_util.company_id() cid from dual`))?.cid;
      if(!cid) return res.status(400).json({error:'Company not configured'});
      const binds={cid}; use.forEach(c=>binds[c]=b[c]);
      await q(`update org_company set ${use.map(c=>`${c}=:${c}`).join(',')}, updated_date=systimestamp, updated_by=:ub where company_id=:cid`,{...binds,ub:req.user?.u||'api'});
      await auditLog(req.user?.u,'UPDATE','ADMIN','ORG_COMPANY',cid,'company profile updated');
      res.json({ok:true});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
  app.post('/api/company/logo', async (req,res)=>{
    try{
      if(!needAdmin(req,res)) return;
      const { logo_base64, logo_mime_type } = req.body||{};
      if(!logo_base64) return res.status(400).json({error:'No image data'});
      const buf=Buffer.from(String(logo_base64),'base64');
      if(!buf.length || buf.length>1024*1024) return res.status(400).json({error:'Logo must be an image under 1MB'});
      if(!/^image\/(png|jpe?g|gif|webp|svg\+xml)$/.test(logo_mime_type||'')) return res.status(400).json({error:'Unsupported image type'});
      const cid=(await one(`select apharma.pkg_util.company_id() cid from dual`))?.cid;
      if(!cid) return res.status(400).json({error:'Company not configured'});
      const { pool } = await import('../db.js');
      const conn=await pool.getConnection();
      try{
        await conn.execute(`update org_company set logo_blob=:b, logo_mime_type=:m, updated_date=systimestamp
          where company_id=:cid`,{b:buf,m:logo_mime_type,cid},{autoCommit:true});
      }finally{ try{ await conn.close(); }catch(_){} }
      res.json({ok:true});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
  app.delete('/api/company/logo', async (req,res)=>{
    try{
      if(!needAdmin(req,res)) return;
      const cid=(await one(`select apharma.pkg_util.company_id() cid from dual`))?.cid;
      if(!cid) return res.status(400).json({error:'Company not configured'});
      await q(`update org_company set logo_blob=empty_blob(), logo_mime_type=null, updated_date=systimestamp
        where company_id=:cid`,{cid});
      res.json({ok:true});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
  app.get('/api/doc-sequences', async (req,res)=>{ try{ res.json({rows: await q(`select * from org_doc_sequence order by doc_type,period`)}); }catch(e){res.status(500).json({error:friendlyError(e)});} });

  // ---------- invoice / receipt settings ----------
  const OIS_COLS = ['show_logo','show_customer','show_customer_phone','show_branch','show_tax','show_discount',
    'show_payment_method','show_paid','show_change','show_due','paper_size','print_margin','font_size','terms_text'];
  const YN = v => (v === 'Y' || v === 'N' || v === true || v === false) ? (v === true || v === 'Y' ? 'Y' : 'N') : null;

  app.get('/api/invoice-settings', async (req,res)=>{
    try{
      const cid=(await one(`select apharma.pkg_util.company_id() cid from dual`))?.cid;
      const row = cid ? await one(`select * from org_invoice_setting where company_id=:cid`,{cid}) : null;
      res.json({row: row || {company_id:cid, paper_size:'80mm', font_size:'normal', print_margin:'1.5mm'}});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.put('/api/invoice-settings', async (req,res)=>{
    try{
      if(!needAdmin(req,res)) return;
      const b=req.body||{};
      const cid=(await one(`select apharma.pkg_util.company_id() cid from dual`))?.cid;
      if(!cid) return res.status(400).json({error:'Company not configured'});
      const sets=[]; const binds={cid};
      for(const c of OIS_COLS){
        if(b[c]===undefined) continue;
        if(c.startsWith('show_')){ const v=YN(b[c]); if(v===null) return res.status(400).json({error:`${c} must be Y or N`}); sets.push(`${c}=:${c}`); binds[c]=v; }
        else if(c==='paper_size'){ if(!['80mm','58mm','A4'].includes(b[c])) return res.status(400).json({error:'paper_size must be 80mm, 58mm or A4'}); sets.push(`${c}=:${c}`); binds[c]=b[c]; }
        else if(c==='font_size'){ if(!['small','normal','large'].includes(b[c])) return res.status(400).json({error:'font_size must be small, normal or large'}); sets.push(`${c}=:${c}`); binds[c]=b[c]; }
        else if(c==='print_margin'){ sets.push(`${c}=:${c}`); binds[c]=String(b[c]).slice(0,20); }
        else if(c==='terms_text'){ sets.push(`${c}=:${c}`); binds[c]=b[c]==null?null:String(b[c]).slice(0,8000); }
      }
      if(!sets.length) return res.status(400).json({error:'No fields'});
      sets.push('updated_date=systimestamp');
      const exists = await one(`select setting_id from org_invoice_setting where company_id=:cid`,{cid});
      if(!exists){
        await q(`insert into org_invoice_setting(company_id) values(:cid)`,{cid});
      }
      await q(`update org_invoice_setting set ${sets.join(',')} where company_id=:cid`,binds);
      await auditLog(req.user?.u,'UPDATE','ADMIN','ORG_INVOICE_SETTING',cid,'invoice settings updated');
      res.json({ok:true});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });

  app.get('/api/users', async (req,res)=>{
    try{ res.json({rows: await q(`select u.user_id,u.username,u.full_name,u.email,u.phone,u.is_active,u.last_login,r.role_name,u.branch_id
      from sec_user u join sec_role r on r.role_id=u.role_id order by u.username`)}); }
    catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.post('/api/users', async (req,res)=>{
    try{
      if(!needAdmin(req,res)) return;
      const b=req.body||{};
      if(!b.username||!b.password||!b.full_name) return res.status(400).json({error:'username,password,full_name required'});
      if(!USERNAME_RE.test(String(b.username).trim())) return res.status(400).json({error:'Username must be 3-30 chars: letters, digits, _ . -'});
      if(!passwordPolicy(b.password)) return res.status(400).json({error:'Password must be at least 8 characters with letters and numbers'});
      const dupU=await one(`select user_id from sec_user where upper(username)=upper(:u)`,{u:b.username});
      if(dupU) return res.status(409).json({error:'Username already exists'});
      const { pool } = await import('../db.js');
      const conn=await pool.getConnection();
      try{
        const r=await conn.execute(`begin insert into sec_user(username,password_hash,full_name,role_id,branch_id,email,phone,is_active,created_by)
          values(:u,:ph,:fn,:r,:br,:e,:ph2,'Y',:cb)
          returning user_id into :rid; end;`,
          {u:b.username.trim(),ph:hashPassword(b.password),fn:b.full_name,r:b.role_id,br:b.branch_id,e:b.email,ph2:b.phone,cb:req.user?.u||'api',rid:{dir:oracledb.BIND_OUT,type:oracledb.NUMBER}},{outFormat:oracledb.OUT_FORMAT_OBJECT});
        await conn.commit();
        await auditLog(req.user?.u,'CREATE','ADMIN','SEC_USER',r.outBinds.rid,`user ${b.username} created`);
        res.json({ok:true,id:r.outBinds.rid});
      }catch(e){ await conn.rollback(); throw e; }
      finally{ await conn.close(); }
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
  app.put('/api/users/:id', async (req,res)=>{
    try{
      if(!needAdmin(req,res)) return;
      const b=req.body||{};
      const targetId=Number(req.params.id);
      const cur=await one(`select user_id,username from sec_user where user_id=:id`,{id:targetId});
      if(!cur) return res.status(404).json({error:'User not found'});
      // last-active-admin protection
      const guard=await lastActiveAdminGuard(targetId,{is_active:b.is_active,role_id:b.role_id});
      if(guard) return res.status(400).json({error:guard});
      const sets=['full_name','role_id','branch_id','email','phone','is_active'];
      const use=sets.filter(c=>b[c]!==undefined);
      const binds={id:targetId}; let sql='';
      if(b.username!==undefined){
        const nu=String(b.username).trim();
        if(!USERNAME_RE.test(nu)) return res.status(400).json({error:'Username must be 3-30 chars: letters, digits, _ . -'});
        if(nu.toLowerCase()!==String(cur.username).toLowerCase()){
          const dup=await one(`select user_id from sec_user where upper(username)=upper(:u) and user_id<>:id`,{u:nu,id:targetId});
          if(dup) return res.status(409).json({error:'Username already exists'});
          sql+='username=:nu,'; binds.nu=nu;
        }
      }
      if(b.password){
        if(!passwordPolicy(b.password)) return res.status(400).json({error:'Password must be at least 8 characters with letters and numbers'});
        sql+='password_hash=:ph,password_changed_date=systimestamp,'; binds.ph=hashPassword(b.password);
      }
      if(use.length){ sql+=use.map(c=>`${c}=:${c}`).join(',')+', '; use.forEach(c=>binds[c]=b[c]); }
      sql=sql.replace(/,\s*$/,'');
      if(!sql) return res.status(400).json({error:'No fields'});
      await q(`update sec_user set ${sql} where user_id=:id`,binds);
      if(b.password||b.is_active==='N') await revokeUserSessions(targetId);
      await auditLog(req.user?.u,'UPDATE','ADMIN','SEC_USER',targetId,
        `user ${cur.username} updated${b.username?` (username -> ${binds.nu||cur.username})`:''}${b.password?' (password reset)':''}${b.is_active?` (active=${b.is_active})`:''}`);
      res.json({ok:true});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
  mountCrud(app,'/api/roles','sec_role',{pk:'ROLE_ID',pkName:'role_id',cols:['role_id','role_name','description'],order:'role_name',searchCols:['role_name']});
  mountCrud(app,'/api/permissions','sec_permission',{pk:'PERM_ID',pkName:'perm_id',cols:['perm_id','perm_code','perm_name','module'],order:'module,perm_code',searchCols:['perm_code','perm_name'],delete_guard:false});
  app.get('/api/roles/:id/permissions', async (req,res)=>{
    try{ res.json({rows: await q(`select p.perm_id,p.perm_code,p.perm_name,p.module from sec_permission p
      join sec_role_permission rp on rp.perm_id=p.perm_id where rp.role_id=:id order by p.module,p.perm_code`,{id:req.params.id})}); }
    catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.put('/api/roles/:id/permissions', async (req,res)=>{
    try{
      if(!needAdmin(req,res)) return;
      const ids=(req.body?.perm_ids)||[];
      const { pool } = await import('../db.js');
      const conn=await pool.getConnection();
      try{
        await conn.execute(`delete from sec_role_permission where role_id=:r`,[req.params.id]);
        for(const pid of ids) await conn.execute(`insert into sec_role_permission(role_id,perm_id) values(:r,:p)`,[req.params.id,pid]);
        await conn.commit();
      }catch(e){ await conn.rollback(); await conn.close(); throw e; }
      await conn.close(); res.json({ok:true});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
  app.get('/api/audit', async (req,res)=>{
    try{
      const b={}; let sql=`select * from aud_log where 1=1`;
      if(req.query.q){sql+=` and (upper(action) like upper('%'||:q||'%') or upper(module) like upper('%'||:q||'%') or upper(username) like upper('%'||:q||'%'))`;b.q=req.query.q;}
      sql+=` order by log_id desc offset :off rows fetch next :lim rows only`;
      b.off=parseInt(req.query.offset)||0;b.lim=Math.min(parseInt(req.query.limit)||100,500);
      res.json({rows: await q(sql,b)});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
}
