import oracledb from 'oracledb';
import { friendlyError } from '../logger.js';
import { q, one } from '../db.js';

export function mountFinance(app){
  app.get('/api/journal', async (req,res)=>{
    try{
      const b={}; let sql=`select h.je_id,h.je_no,h.je_date,h.narration,h.ref_type,h.ref_no,h.status,h.created_by
        from fin_journal_h h where 1=1`;
      if(req.query.from){sql+=` and h.je_date>=to_date(:f,'YYYY-MM-DD')`;b.f=req.query.from;}
      if(req.query.to){sql+=` and h.je_date<to_date(:t,'YYYY-MM-DD')+1`;b.t=req.query.to;}
      sql+=` order by h.je_id desc offset :off rows fetch next :lim rows only`;
      b.off=parseInt(req.query.offset)||0;b.lim=Math.min(parseInt(req.query.limit)||100,500);
      res.json({rows: await q(sql,b)});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.get('/api/journal/:id', async (req,res)=>{
    try{
      const h=await one(`select * from fin_journal_h where je_id=:id`,{id:req.params.id});
      const d=await q(`select l.*, a.account_code, a.account_name from fin_journal_d l join fin_account a on a.account_id=l.account_id where l.je_id=:id`,{id:req.params.id});
      res.json({header:h,lines:d});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.post('/api/journal/:id/reverse', async (req,res)=>{
    try{
      const { pool } = await import('../db.js');
      const conn=await pool.getConnection();
      try{ await conn.execute(`begin apharma.pkg_finance.reverse_journal(:id,:u,:r); end;`,{id:req.params.id,u:'api',r:req.body?.reason||null}); await conn.commit(); }
      catch(e){ await conn.rollback(); await conn.close(); throw e; }
      await conn.close(); res.json({ok:true});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });
  app.get('/api/finance/trial-balance', async (req,res)=>{
    try{
      const b={}; let cond='';
      if(req.query.from){cond+=` and h.je_date>=to_date(:f,'YYYY-MM-DD')`;b.f=req.query.from;}
      if(req.query.to){cond+=` and h.je_date<to_date(:t,'YYYY-MM-DD')+1`;b.t=req.query.to;}
      res.json({rows: await q(`select a.account_code,a.account_name,a.account_type,
        nvl(sum(l.dr_amount),0) dr, nvl(sum(l.cr_amount),0) cr, nvl(sum(l.dr_amount-l.cr_amount),0) balance
        from fin_account a
        left join (select d.* from fin_journal_d d join fin_journal_h h on h.je_id=d.je_id and h.status='POSTED' where 1=1${cond}) l on l.account_id=a.account_id
        group by a.account_code,a.account_name,a.account_type,a.account_id
        order by a.account_code`,b)});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.get('/api/finance/gl', async (req,res)=>{
    try{
      const b={id:req.query.account_id};
      res.json({rows: await q(`select h.je_no,h.je_date,l.dr_amount,l.cr_amount,l.narration
        from fin_journal_d l join fin_journal_h h on h.je_id=l.je_id
        where l.account_id=:id and h.status='POSTED' order by h.je_date,h.je_id`,b)});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  app.get('/api/finance/profit-loss', async (req,res)=>{
    try{
      const b={}; let cond='';
      if(req.query.from){cond+=` and h.je_date>=to_date(:f,'YYYY-MM-DD')`;b.f=req.query.from;}
      if(req.query.to){cond+=` and h.je_date<to_date(:t,'YYYY-MM-DD')+1`;b.t=req.query.to;}
      res.json({rows: await q(`select a.account_code,a.account_name,
        nvl(sum(l.dr_amount),0) dr, nvl(sum(l.cr_amount),0) cr,
        nvl(sum(l.cr_amount)-sum(l.dr_amount),0) net
        from fin_account a
        left join (select d.* from fin_journal_d d join fin_journal_h h on h.je_id=d.je_id and h.status='POSTED' and h.ref_type<>'FY_CLOSE'
                   ${cond}) l on l.account_id=a.account_id
        where a.account_type in ('INCOME','EXPENSE')
        group by a.account_code,a.account_name,a.account_type,a.account_id
        order by a.account_type,a.account_code`,b)});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
  // cash & bank books with opening / period net / closing balances
  const bookQuery = (kind)=>{
    const acctCond = kind==='cash'
      ? `(a.sub_type in ('CASH','BANK','CARD','MOBILE') or a.account_name like '%Cash%' or a.account_name like '%Bank%')`
      : `(a.sub_type in ('BANK','CARD','MOBILE') or a.account_name like '%Bank%')`;
    return { acctCond };
  };
  const bookHandler = (kind)=>async (req,res)=>{
    try{
      const b={}; let cond='';
      if(req.query.from){cond+=` and h.je_date>=to_date(:f,'YYYY-MM-DD')`;b.f=req.query.from;}
      if(req.query.to){cond+=` and h.je_date<to_date(:t,'YYYY-MM-DD')+1`;b.t=req.query.to;}
      const { acctCond } = bookQuery(kind);
      const base=`from fin_journal_d l join fin_journal_h h on h.je_id=l.je_id and h.status='POSTED'
        join fin_account a on a.account_id=l.account_id
        where ${acctCond}`;
      const rows=await q(`select h.je_no,h.je_date,a.account_name,l.dr_amount,l.cr_amount,l.narration
        ${base} ${cond} order by h.je_date desc,h.je_id desc fetch first 300 rows only`,b);
      // balances over the FULL history (not limited to the 300 displayed rows)
      let opening={bal:0};
      if(req.query.from){
        const ob={f:req.query.from};
        opening=await one(`select nvl(sum(l.dr_amount-l.cr_amount),0) bal ${base} and h.je_date<to_date(:f,'YYYY-MM-DD')`,ob);
      }
      const net=await one(`select nvl(sum(l.dr_amount-l.cr_amount),0) bal ${base} ${cond}`,b);
      res.json({rows, opening:Number(opening?.bal||0), net:Number(net?.bal||0), closing:Number(opening?.bal||0)+Number(net?.bal||0)});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  };
  app.get('/api/finance/cash-book', bookHandler('cash'));
  app.get('/api/finance/bank-book', bookHandler('bank'));
  app.get('/api/finance/balance-sheet', async (req,res)=>{
    try{
      const b={}; let cond='';
      if(req.query.to){cond+=` and h.je_date<to_date(:t,'YYYY-MM-DD')+1`;b.t=req.query.to;}
      if(req.query.from){cond+=` and h.je_date>=to_date(:f,'YYYY-MM-DD')`;b.f=req.query.from;}
      res.json({rows: await q(`select a.account_type,a.account_code,a.account_name,
        nvl(sum(l.dr_amount),0) dr, nvl(sum(l.cr_amount),0) cr, nvl(sum(l.dr_amount-l.cr_amount),0) balance
        from fin_account a
        left join (select d.* from fin_journal_d d join fin_journal_h h on h.je_id=d.je_id and h.status='POSTED' where 1=1${cond}) l on l.account_id=a.account_id
        where a.account_type in ('ASSET','LIABILITY','EQUITY')
        group by a.account_type,a.account_code,a.account_name,a.account_id
        order by a.account_type,a.account_code`,b)});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });
}
