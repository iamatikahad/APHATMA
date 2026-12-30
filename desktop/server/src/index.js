import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import 'dotenv/config';
import { authMiddleware, login, refresh, logout, signToken, verifyPassword, hashPassword, getUserRow, issueRefreshToken, revokeUserSessions, auditLog } from './auth.js';
import { mountRoutes } from './routes.js';
import { initDb, db } from './db.js';

initDb();
const app = express();
app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: true, methods: ['GET','POST','PUT','DELETE','OPTIONS'], allowedHeaders: ['Content-Type','Authorization'] }));
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'AR Pharma Desktop API', version: '1.0.0' }));
app.post('/api/auth/login', (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
    const result = login(username, password);
    if (!result) return res.status(401).json({ error: 'Invalid credentials' });
    res.json({ token: signToken(result.user), refreshToken: result.refreshToken, user: result.user });
  } catch (e) { res.status(500).json({ error: 'Login failed' }); }
});
app.post('/api/auth/refresh', (req, res) => {
  const r = refresh(req.body?.refreshToken);
  if (!r) return res.status(401).json({ error: 'Session expired' });
  res.json({ token: signToken(r.user), refreshToken: r.refreshToken, user: r.user });
});
app.post('/api/auth/logout', (req, res) => { logout(req.body?.refreshToken); res.json({ ok: true }); });
app.get('/api/auth/me', authMiddleware, (req, res) => res.json({ user: getUserRow(req.user.uid) }));
app.post('/api/auth/change-credentials', authMiddleware, (req, res) => {
  try {
    const b = req.body || {};
    const uid = req.user.uid;
    const acct = db.prepare(`select user_id,username,password_hash,is_active from sec_user where user_id=?`).get(uid);
    if (!acct || acct.is_active !== 'Y') return res.status(401).json({ error: 'Account not active' });
    if (!verifyPassword(b.current_password, acct.password_hash)) return res.status(400).json({ error: 'Current password is incorrect' });
    const sets = []; const params = [];
    const newUser = String(b.new_username || '').trim();
    if (newUser && newUser.toLowerCase() !== String(acct.username).toLowerCase()) {
      if (!/^[A-Za-z0-9_.\-]{3,30}$/.test(newUser)) return res.status(400).json({ error: 'Invalid username' });
      if (db.prepare(`select user_id from sec_user where upper(username)=upper(?) and user_id<>?`).get(newUser, uid)) return res.status(409).json({ error: 'Username already taken' });
      sets.push('username=?'); params.push(newUser);
    }
    if (b.new_password) {
      if (b.new_password !== b.confirm_password) return res.status(400).json({ error: 'New passwords do not match' });
      if (b.new_password.length < 8) return res.status(400).json({ error: 'Password too short' });
      sets.push('password_hash=?', `password_changed_date=datetime('now')`); params.push(hashPassword(b.new_password));
    }
    if (!sets.length) return res.status(400).json({ error: 'Nothing to change' });
    params.push(uid);
    db.prepare(`update sec_user set ${sets.join(',')} where user_id=?`).run(...params);
    revokeUserSessions(uid);
    const user = getUserRow(uid);
    const refreshToken = issueRefreshToken(uid);
    res.json({ ok: true, token: signToken(user), refreshToken, user });
  } catch (e) { res.status(500).json({ error: 'Could not update credentials' }); }
});
app.use('/api', authMiddleware);
mountRoutes(app);

// Serve the built frontend from the same origin (works in dev and packaged app).
const HERE = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIST = path.join(HERE, '..', '..', 'frontend', 'dist');
if (fs.existsSync(FRONTEND_DIST)) {
  app.use(express.static(FRONTEND_DIST));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
  });
}
app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => res.status(500).json({ error: 'An unexpected error occurred' }));

const port = process.env.PORT || 3939;
const server = app.listen(port, '127.0.0.1', () => console.log(`ARPharma API on http://127.0.0.1:${port}`));
export default server;
