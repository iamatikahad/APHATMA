import oracledb from 'oracledb';
import { q, one, tx, exec } from './db.js';
import { friendlyError } from './logger.js';
import { emitChange } from './sse.js';

// trim + collapse internal whitespace so multi-word values store cleanly
const normStr = v => typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : v;
// split a free-text query into alphanumeric tokens for any-order matching
const queryTerms = s => String(s || '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];

// Generic list+get+create+update+delete for simple masters.
// cfg: { pk, cols:[names], order, where, searchCols:[cols for q filter], guards:{delete?:fn} }
export function mountCrud(app, base, table, cfg) {
  const { pk='ID', cols, order, where='', searchCols=[], pkName, uniqueCols=[], softStatus } = cfg;
  const pkc = pkName || pk.toLowerCase();
  const colSql = cols.join(',');

  app.get(base, async (req,res)=>{
    try{
      const binds={}; let sql=`select ${colSql} from ${table} where 1=1 ${where}`;
      // bind any :param placeholders in the static where clause from query string
      for(const m of (where.match(/:(\w+)/g)||[])){
        const name=m.slice(1);
        binds[name]=req.query[name] ?? null;
      }
      // multi-word search: every query token must appear (any order) in the
      // concatenated searchable columns — case-insensitive substring per token
      const terms = queryTerms(req.query.q);
      if(searchCols.length && terms.length){
        const concat = searchCols.map(c=>`coalesce(to_char(${c}),'')`).join("||' '||");
        sql += ` and (${terms.map((_,i)=>`instr(upper(${concat}),upper(:q${i}))>0`).join(' and ')})`;
        terms.forEach((t,i)=>binds['q'+i]=t);
      }
      if(order) sql+=` order by ${order}`;
      const limit = Math.min(parseInt(req.query.limit)||200, 1000);
      const offset = parseInt(req.query.offset)||0;
      sql += ` offset ${offset} rows fetch next ${limit} rows only`;
      res.json({rows: await q(sql,binds), total: null});
    }catch(e){res.status(500).json({error:friendlyError(e)});}
  });

  app.get(`${base}/:id`, async (req,res)=>{
    try{ res.json({row: await one(`select ${colSql} from ${table} where ${pkc}=:id`,{id:req.params.id})}); }
    catch(e){res.status(500).json({error:friendlyError(e)});}
  });

  app.post(base, async (req,res)=>{
    try{
      const b=req.body||{};
      // drop empty strings so Oracle column defaults apply instead of inserting NULL into NOT NULL cols
      const names=cols.filter(c=>b[c]!==undefined && b[c]!=='' && c!==pkc);
      names.forEach(n=>{ b[n]=normStr(b[n]); });
      if(cfg.autoCode && (b[cfg.autoCode.col]===undefined||b[cfg.autoCode.col]==='')){
        const { pool: p2 } = await import('./db.js');
        const c2 = await p2.getConnection();
        try{
          const r = await c2.execute(`begin :c := apharma.pkg_util.next_doc_no(:t); end;`,
            {c:{dir:oracledb.BIND_OUT,type:oracledb.VARCHAR2,size:60},t:cfg.autoCode.type},{outFormat:oracledb.OUT_FORMAT_OBJECT,autoCommit:true});
          b[cfg.autoCode.col]=r.outBinds.c;
        } finally { await c2.close(); }
        if(!names.includes(cfg.autoCode.col)) names.push(cfg.autoCode.col);
      }
      if(!names.length) return res.status(400).json({error:'No fields'});
      for(const uc of uniqueCols){
        if(b[uc.col]===undefined||b[uc.col]==='') continue;
        const dup=await one(`select ${pkc} id from ${table} where regexp_replace(upper(trim(${uc.col})),'[[:space:]]+',' ')=upper(:v) and ${pkc}<>nvl(:ex,-1)`,{v:normStr(b[uc.col]),ex:req.body.excludeId??-1});
        if(dup) return res.status(409).json({error:`Duplicate ${uc.label||uc.col}: ${b[uc.col]}`});
      }
      const { pool } = await import('./db.js');
      const conn=await pool.getConnection();
      let rid;
      try{
        const r=await conn.execute(
          `begin insert into ${table} (${names.join(',')}) values (${names.map(n=>':'+n).join(',')}) returning ${pkc} into :rid; end;`,
          {...Object.fromEntries(names.map(n=>[n,b[n]])), rid:{dir:oracledb.BIND_OUT,type:oracledb.NUMBER}},{outFormat:oracledb.OUT_FORMAT_OBJECT});
        rid=r.outBinds.rid;
        await conn.commit();
      } finally { await conn.close(); }
      emitChange(base);
      res.json({ok:true,id:rid});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });

  app.put(`${base}/:id`, async (req,res)=>{
    try{
      const b=req.body||{}; const names=cols.filter(c=>b[c]!==undefined && c!==pkc);
      names.forEach(n=>{ b[n]=normStr(b[n]); });
      if(!names.length) return res.status(400).json({error:'No fields'});
      for(const uc of uniqueCols){
        if(b[uc.col]===undefined||b[uc.col]==='') continue;
        const dup=await one(`select ${pkc} id from ${table} where regexp_replace(upper(trim(${uc.col})),'[[:space:]]+',' ')=upper(:v) and ${pkc}<>:id`,{v:normStr(b[uc.col]),id:req.params.id});
        if(dup) return res.status(409).json({error:`Duplicate ${uc.label||uc.col}: ${b[uc.col]}`});
      }
      const sql=`update ${table} set ${names.map(n=>`${n}=:${n}`).join(',')} where ${pkc}=:id`;
      const binds={id:req.params.id}; names.forEach(n=>binds[n]=b[n]);
      const conn=await (await import('./db.js')).pool.getConnection();
      try{ await conn.execute(sql,binds); await conn.commit(); } finally{ await conn.close(); }
      if(cfg.afterUpdate){ try{ await cfg.afterUpdate(req.params.id, b); }catch(_){} }
      emitChange(base);
      res.json({ok:true});
    }catch(e){res.status(400).json({error:friendlyError(e)});}
  });

  app.delete(`${base}/:id`, async (req,res)=>{
    try{
      if(cfg.guards&&cfg.guards.delete){ const r=await cfg.guards.delete(req.params.id); if(r) return res.status(400).json({error:r}); }
      if(softStatus){
        // safe deactivation: never hard-delete master rows referenced by transactions
        await q(`update ${table} set ${softStatus.col}=:sv where ${pkc}=:id`,{sv:softStatus.val,id:req.params.id});
        emitChange(base);
        res.json({ok:true,deactivated:true});
        return;
      }
      await q(`delete from ${table} where ${pkc}=:id`,{id:req.params.id}).catch(async e=>{throw e});
      emitChange(base);
      res.json({ok:true});
    }catch(e){
      if(friendlyError(e)&&friendlyError(e).includes('ORA-02292')) return res.status(400).json({error:'Record is referenced by other data'});
      res.status(500).json({error:friendlyError(e)});
    }
  });
}
