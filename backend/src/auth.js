import crypto from 'crypto';
import oracledb from 'oracledb';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { one, q, pool } from './db.js';

const BCRYPT_PREFIX = '$2';
export const hashPassword = p => bcrypt.hashSync(String(p), 10);
export const isBcryptHash = h => typeof h === 'string' && h.startsWith(BCRYPT_PREFIX);

// verify a password against either the modern bcrypt hash or the legacy
// PKG_UTIL sha256 hash (used by accounts that haven't changed password yet)
export async function verifyPassword(username, password, storedHash) {
  if (isBcryptHash(storedHash)) return bcrypt.compareSync(String(password), storedHash);
  const r = await one(`select apharma.pkg_util.verify_password(:p,:h) v from dual`, { p: password, h: storedHash || '' });
  return r?.v === 'Y';
}

const SECRET = process.env.JWT_SECRET || 'dev-secret';
const REFRESH_TTL_DAYS = 7;
export const signToken = u => jwt.sign({ uid: u.user_id, u: u.username, r: u.role_name }, SECRET, { expiresIn: process.env.JWT_EXPIRES || '12h' });
export const verifyToken = t => { try { return jwt.verify(t, SECRET); } catch { return null; } };
const sha256 = s => crypto.createHash('sha256').update(s).digest('hex');
const newRefreshToken = () => crypto.randomBytes(48).toString('hex');

export async function login(username, password) {
  // fast path: look up the stored hash so bcrypt passwords verify in Node
  const acct = await one(
    `select user_id, password_hash, is_active from sec_user where upper(username)=upper(:u)`,
    { u: String(username).slice(0, 60) });
  let uid = null;
  if (acct && acct.is_active === 'Y') {
    if (isBcryptHash(acct.password_hash)) {
      if (bcrypt.compareSync(String(password).slice(0, 200), acct.password_hash)) {
        uid = acct.user_id;
        await q(`update sec_user set last_login=systimestamp where user_id=:id`, { id: uid });
        await q(`insert into aud_log(username,action,module,entity,entity_id,details) values(:u,'LOGIN','SECURITY','SEC_USER',:id,:u)`,
          { u: username, id: String(uid) }).catch(() => {});
      }
    } else {
      // legacy sha256 path — PKG_SECURITY also enforces is_active + audits
      const conn = await pool.getConnection();
      try {
        const res = await conn.execute(
          `begin :uid := apharma.pkg_security.authenticate(:u,:p); end;`,
          { uid: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }, u: username, p: password },
          { autoCommit: true });
        uid = res.outBinds.uid;
      } catch (e) {
        if (!String(e.message || e).includes('20500')) throw e;
      } finally { await conn.close(); }
    }
  }
  if (!uid) return null;
  const user = await one(
    `select u.user_id, u.username, u.full_name, u.role_id, r.role_name, u.branch_id, u.is_active
       from sec_user u join sec_role r on r.role_id=u.role_id where u.user_id=:id`, { id: uid });
  const refreshToken = newRefreshToken();
  await q(`insert into sec_refresh_token(user_id,token_hash,expires_at)
           values(:u,:h,systimestamp+${REFRESH_TTL_DAYS})`,
    { u: uid, h: sha256(refreshToken) });
  return { user, refreshToken };
}

export async function refresh(refreshToken) {
  if (!refreshToken) return null;
  const row = await one(
    `select t.token_id, t.user_id, u.username, u.full_name, r.role_name, u.branch_id, u.is_active
       from sec_refresh_token t join sec_user u on u.user_id=t.user_id join sec_role r on r.role_id=u.role_id
      where t.token_hash=:h and t.revoked='N' and t.expires_at>systimestamp`, { h: sha256(refreshToken) });
  if (!row || row.is_active !== 'Y') return null;
  // rotate: revoke old, issue new
  await q(`update sec_refresh_token set revoked='Y' where token_id=:id`, { id: row.token_id });
  const newToken = newRefreshToken();
  await q(`insert into sec_refresh_token(user_id,token_hash,expires_at) values(:u,:h,systimestamp+${REFRESH_TTL_DAYS})`,
    { u: row.user_id, h: sha256(newToken) });
  return { user: row, refreshToken: newToken };
}

export async function logout(refreshToken) {
  if (refreshToken) await q(`update sec_refresh_token set revoked='Y' where token_hash=:h`, { h: sha256(refreshToken) });
}

export async function getUserRow(uid) {
  return one(
    `select u.user_id, u.username, u.full_name, u.role_id, r.role_name, u.branch_id, u.is_active
       from sec_user u join sec_role r on r.role_id=u.role_id where u.user_id=:id`, { id: uid });
}

export async function issueRefreshToken(uid) {
  const refreshToken = newRefreshToken();
  await q(`insert into sec_refresh_token(user_id,token_hash,expires_at)
           values(:u,:h,systimestamp+${REFRESH_TTL_DAYS})`,
    { u: uid, h: sha256(refreshToken) });
  return refreshToken;
}

export async function revokeUserSessions(uid, exceptTokenHash = null) {
  if (exceptTokenHash) {
    await q(`update sec_refresh_token set revoked='Y' where user_id=:u and token_hash<>:h`, { u: uid, h: exceptTokenHash });
  } else {
    await q(`update sec_refresh_token set revoked='Y' where user_id=:u`, { u: uid });
  }
}

export function auditLog(username, action, module, entity, entityId, details) {
  return q(`insert into aud_log(username,action,module,entity,entity_id,details)
            values(:u,:a,:m,:e,:i,:d)`,
    { u: String(username || 'system').slice(0, 100), a: String(action).slice(0, 50),
      m: module || null, e: entity || null, i: entityId != null ? String(entityId) : null,
      d: details ? String(details).slice(0, 4000) : null }).catch(() => {});
}

export async function authMiddleware(req, res, next) {
  const h = req.headers.authorization || '';
  const t = h.startsWith('Bearer ') ? h.slice(7) : null;
  const p = t && verifyToken(t);
  if (!p) return res.status(401).json({ error: 'Unauthorized' });
  req.user = p;
  next();
}
