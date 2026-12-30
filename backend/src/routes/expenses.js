import oracledb from 'oracledb';
import { friendlyError } from '../logger.js';
import { q, one } from '../db.js';
import { emitChange } from '../sse.js';

export function mountExpenses(app){
  app.get('/api/expenses', async (req,res)=>{
    try{
      const b={}; let sql=`select e.*, c.cat_name, w.branch_name, a.account_name
        from fin_expense e left join fin_expense_category c on c.exp_cat_id=e.exp_cat_id
        left join org_branch w on w.branch_id=e.branch_id left join fin_account a on a.account_id=e.account_id where 1=1`;
      if(req.query.from){sql+=` and e.exp_date>=to_date(:f,'YYYY-MM-DD')`;b.f=req.query.from;}
      if(req.query.to){sql+=` and e.exp_date<to_date(:t,'YYYY-MM-DD')+1`;b.t=req.query.to;}
      if(req.query.cat){sql+=` and e.exp_cat_id=:c`;b.c=req.query.cat;}
      sql+=` order by e.exp_id desc offset :off rows fetch next :lim rows only`;
      b.off=parseInt(req.query.offset)||0;b.lim=Math.min(parseInt(req.query.limit)||100,500);
      res.json({rows: await q(sql,b)});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.post('/api/expenses', async (req,res)=>{
    try{
      const b=req.body||{};
      const amt=Number(b.amount);
      if(!b.exp_cat_id||!isFinite(amt)||amt<=0) return res.status(400).json({error:'A category and a positive amount are required'});
      if(b.payment_method){
        const pm=await one(`select method_code from fin_payment_method where is_active='Y'
          and (upper(method_code)=:m or upper(method_name)=:m) fetch first 1 rows only`,{m:String(b.payment_method).toUpperCase()});
        if(!pm) return res.status(400).json({error:`Unknown or inactive payment method: ${b.payment_method}`});
        b.payment_method=pm.method_code;
      }
      const { pool } = await import('../db.js');
      const conn=await pool.getConnection();
      try{
        await conn.execute(`begin :eid := apharma.pkg_finance.post_expense(:cat,:br,:dt,:amt,:pm,:acct,:desc,:u); end;`,
          {eid:{dir:oracledb.BIND_OUT,type:oracledb.NUMBER},cat:b.exp_cat_id,br:b.branch_id,dt:b.exp_date?new Date(b.exp_date):null,amt,pm:b.payment_method||'CASH',acct:b.account_id,desc:b.description,u:'api'});
        await conn.commit();
      }catch(e){ await conn.rollback(); await conn.close(); throw e; }
      await conn.close(); emitChange('expenses'); res.json({ok:true});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
}
