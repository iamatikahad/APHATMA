import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { db } from './db.js';

export const hashPassword = p => bcrypt.hashSync(String(p), 10);
export const verifyPassword = (pw, hash) => bcrypt.compareSync(String(pw), String(hash || ''));

const SECRET = process.env.JWT_SECRET || 'arpharma-desktop-secret';
const REFRESH_TTL_DAYS = 30;
export const signToken = u => jwt.sign({ uid: u.user_id, u: u.username, r: u.role_name }, SECRET, { expiresIn: '30d' });
export const verifyToken = t => { try { return jwt.verify(t, SECRET); } catch { return null; } };
const sha256 = s => crypto.createHash('sha256').update(s).digest('hex');
const newRefreshToken = () => crypto.randomBytes(48).toString('hex');

const getUser = id => db.prepare(`select u.user_id,u.username,u.full_name,u.role_id,r.role_name,u.branch_id,u.is_active
  from sec_user u left join sec_role r on r.role_id=u.role_id where u.user_id=?`).get(id);

export function login(username, password) {
  const acct = db.prepare(`select user_id,password_hash,is_active from sec_user where upper(username)=upper(?)`).get(String(username).slice(0, 60));
  if (!acct || acct.is_active !== 'Y' || !verifyPassword(password, acct.password_hash)) return null;
  db.prepare(`update sec_user set last_login=datetime('now') where user_id=?`).run(acct.user_id);
  auditLog(username, 'LOGIN', 'SECURITY', 'SEC_USER', acct.user_id, '');
  const refreshToken = newRefreshToken();
  db.prepare(`insert into sec_refresh_token(user_id,token_hash,expires_at) values(?,?,datetime('now','+${REFRESH_TTL_DAYS} days'))`)
    .run(acct.user_id, sha256(refreshToken));
  return { user: getUser(acct.user_id), refreshToken };
}

export function refresh(refreshToken) {
  if (!refreshToken) return null;
  const row = db.prepare(`select t.token_id,t.user_id,u.username,u.full_name,u.is_active from sec_refresh_token t
    join sec_user u on u.user_id=t.user_id where t.token_hash=? and t.revoked='N' and t.expires_at>datetime('now')`).get(sha256(refreshToken));
  if (!row || row.is_active !== 'Y') return null;
  db.prepare(`update sec_refresh_token set revoked='Y' where token_id=?`).run(row.token_id);
  const newToken = newRefreshToken();
  db.prepare(`insert into sec_refresh_token(user_id,token_hash,expires_at) values(?,?,datetime('now','+${REFRESH_TTL_DAYS} days'))`)
    .run(row.user_id, sha256(newToken));
  return { user: getUser(row.user_id), refreshToken: newToken };
}

export const logout = rt => { if (rt) db.prepare(`update sec_refresh_token set revoked='Y' where token_hash=?`).run(sha256(rt)); };
export const getUserRow = getUser;
export const issueRefreshToken = uid => { const t = newRefreshToken(); db.prepare(`insert into sec_refresh_token(user_id,token_hash,expires_at) values(?,?,datetime('now','+${REFRESH_TTL_DAYS} days'))`).run(uid, sha256(t)); return t; };
export const revokeUserSessions = (uid, exceptHash) => exceptHash
  ? db.prepare(`update sec_refresh_token set revoked='Y' where user_id=? and token_hash<>?`).run(uid, exceptHash)
  : db.prepare(`update sec_refresh_token set revoked='Y' where user_id=?`).run(uid);

export function auditLog(username, action, module, entity, entityId, details) {
  try { db.prepare(`insert into aud_log(username,action,module,entity,entity_id,details) values(?,?,?,?,?,?)`)
    .run(String(username || 'system').slice(0, 100), String(action).slice(0, 50), module || null, entity || null, entityId != null ? String(entityId) : null, details ? String(details).slice(0, 4000) : null); } catch {}
}

export function authMiddleware(req, res, next) {
  const h = req.headers.authorization || '';
  const p = h.startsWith('Bearer ') ? verifyToken(h.slice(7)) : null;
  if (!p) return res.status(401).json({ error: 'Unauthorized' });
  req.user = p;
  next();
}
