import { db } from './db.js';
import { auditLog } from './auth.js';

const normStr = v => typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : v;
const terms = s => String(s || '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];

// doc number generator mirroring ORG_DOC_SEQUENCE (CUST-, SUPP-, PUR-, INV-, etc.)
export function nextDocNo(type){
  const period = new Date().getFullYear() + '-' + String(new Date().getMonth() + 1).padStart(2, '0');
  const row = db.prepare(`select last_value from org_doc_sequence where doc_type=? and period=?`).get(type, period);
  const next = (row ? row.last_value : 0) + 1;
  db.prepare(`insert into org_doc_sequence(doc_type,period,last_value) values(?,?,?)
    on conflict(doc_type,period) do update set last_value=excluded.last_value`).run(type, period, next);
  const prefix = { CUST: 'CUST', SUPP: 'SUPP', PURCHASE: 'PUR', SALE: 'INV', PRET: 'PRT', SRET: 'SRT', JE: 'JE', EXP: 'EXP', ADJ: 'ADJ' }[type] || type;
  return `${prefix}-${period}-${String(next).padStart(6, '0')}`;
}

export function mountCrud(app, base, table, cfg) {
  const { pk = 'id', cols, order, where = '', searchCols = [], pkName, uniqueCols = [], softStatus, autoCode } = cfg;
  const pkc = pkName || pk.toLowerCase();

  app.get(base, (req, res) => {
    try {
      const params = []; let sql = `select ${cols.join(',')} from ${table} where 1=1 ${where}`;
      for (const m of (where.match(/:(\w+)/g) || [])) { params.push(req.query[m.slice(1)] ?? null); }
      const ts = terms(req.query.q);
      if (searchCols.length && ts.length) {
        const concat = searchCols.map(c => `coalesce(cast(${c} as text),'')`).join("||' '||");
        ts.forEach(t => { sql += ` and instr(lower(${concat}),?)>0`; params.push(t); });
      }
      if (order) sql += ` order by ${order}`;
      const limit = Math.min(parseInt(req.query.limit) || 200, 1000);
      const offset = parseInt(req.query.offset) || 0;
      sql += ` limit ? offset ?`; params.push(limit, offset);
      res.json({ rows: db.prepare(sql).all(...params), total: null });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  app.get(`${base}/:id`, (req, res) => {
    try { res.json({ row: db.prepare(`select ${cols.join(',')} from ${table} where ${pkc}=?`).get(req.params.id) || null }); }
    catch (e) { res.status(500).json({ error: e.message }); }
  });

  app.post(base, (req, res) => {
    try {
      const b = { ...(req.body || {}) };
      const names = cols.filter(c => b[c] !== undefined && b[c] !== '' && c !== pkc);
      names.forEach(n => { b[n] = normStr(b[n]); });
      if (autoCode && (b[autoCode.col] === undefined || b[autoCode.col] === '')) {
        b[autoCode.col] = nextDocNo(autoCode.type);
        if (!names.includes(autoCode.col)) names.push(autoCode.col);
      }
      if (!names.length) return res.status(400).json({ error: 'No fields' });
      for (const uc of uniqueCols) {
        if (b[uc.col] === undefined || b[uc.col] === '') continue;
        const dup = db.prepare(`select ${pkc} id from ${table} where upper(trim(${uc.col}))=upper(?) and ${pkc}<>?`)
          .get(normStr(b[uc.col]), req.body.excludeId ?? -1);
        if (dup) return res.status(409).json({ error: `Duplicate ${uc.label || uc.col}: ${b[uc.col]}` });
      }
      const sql = `insert into ${table} (${names.join(',')}) values (${names.map(() => '?').join(',')})`;
      const info = db.prepare(sql).run(...names.map(n => b[n]));
      auditLog('api', 'CREATE', table.toUpperCase(), pkc, info.lastInsertRowid, '');
      res.json({ ok: true, id: info.lastInsertRowid });
    } catch (e) { res.status(400).json({ error: e.message }); }
  });

  app.put(`${base}/:id`, (req, res) => {
    try {
      const b = { ...(req.body || {}) };
      const names = cols.filter(c => b[c] !== undefined && c !== pkc);
      names.forEach(n => { b[n] = normStr(b[n]); });
      if (!names.length) return res.status(400).json({ error: 'No fields' });
      for (const uc of uniqueCols) {
        if (b[uc.col] === undefined || b[uc.col] === '') continue;
        const dup = db.prepare(`select ${pkc} id from ${table} where upper(trim(${uc.col}))=upper(?) and ${pkc}<>?`)
          .get(normStr(b[uc.col]), req.params.id);
        if (dup) return res.status(409).json({ error: `Duplicate ${uc.label || uc.col}: ${b[uc.col]}` });
      }
      db.prepare(`update ${table} set ${names.map(n => `${n}=?`).join(',')} where ${pkc}=?`)
        .run(...names.map(n => b[n]), req.params.id);
      auditLog('api', 'UPDATE', table.toUpperCase(), pkc, req.params.id, '');
      if (cfg.afterUpdate) { try { cfg.afterUpdate(req.params.id, b); } catch {} }
      res.json({ ok: true });
    } catch (e) { res.status(400).json({ error: e.message }); }
  });

  app.delete(`${base}/:id`, (req, res) => {
    try {
      if (cfg.guards?.delete) { const r = cfg.guards.delete(req.params.id); if (r) return res.status(400).json({ error: r }); }
      if (softStatus) {
        db.prepare(`update ${table} set ${softStatus.col}=? where ${pkc}=?`).run(softStatus.val, req.params.id);
        return res.json({ ok: true, deactivated: true });
      }
      db.prepare(`delete from ${table} where ${pkc}=?`).run(req.params.id);
      res.json({ ok: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });
}
