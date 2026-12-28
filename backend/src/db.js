import oracledb from 'oracledb';
import 'dotenv/config';

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
oracledb.fetchAsString = [oracledb.CLOB];

export const pool = await oracledb.createPool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  connectString: process.env.DB_CONNECT_STRING,
  poolMin: 1, poolMax: 8, poolIncrement: 1,
});

export async function q(sql, binds = {}, opts = {}) {
  let conn;
  try {
    conn = await pool.getConnection();
    const isRead = /^\s*(select|with)/i.test(sql);
    const r = await conn.execute(sql, binds, { outFormat: oracledb.OUT_FORMAT_OBJECT, autoCommit: isRead, ...opts });
    if (!isRead && !opts.noCommit) await conn.commit();
    return (r.rows || []).map(row => Object.fromEntries(
      Object.entries(row).map(([k, v]) => [k.toLowerCase(), v])));
  } finally { if (conn) await conn.close(); }
}

export async function one(sql, binds = {}) {
  const rows = await q(sql, binds);
  return rows[0] || null;
}

export async function tx(fn) {
  const conn = await pool.getConnection();
  try {
    const out = await fn(conn);
    await conn.commit();
    return out;
  } catch (e) {
    try { await conn.rollback(); } catch {}
    throw e;
  } finally { await conn.close(); }
}

export async function exec(conn, sql, binds = {}) {
  return conn.execute(sql, binds, { autoCommit: false });
}
