import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import 'dotenv/config';
import { authMiddleware, login, refresh, logout, signToken, verifyPassword, hashPassword, getUserRow, issueRefreshToken, revokeUserSessions, auditLog } from './auth.js';
import { mountRoutes } from './routes/index.js';
import { sseHandler } from './sse.js';
import { logError } from './logger.js';

const app = express();
app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
// CORS: explicit allowlist only — production frontend + local dev origins.
// Extra origins can be added via CORS_ORIGIN env (comma-separated).
const allowedOrigins = new Set([
  'https://aparma.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...(process.env.CORS_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean),
]);
app.use(cors({
  origin: (origin, cb) => {
    // no Origin header = server-to-server / curl / mobile — allow
    if (!origin || allowedOrigins.has(origin)) return cb(null, true);
    return cb(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 600,
}));
app.use(express.json({ limit: '5mb' }));

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many login attempts. Please try again later.' } });
const apiLimiter = rateLimit({ windowMs: 60 * 1000, limit: 600, standardHeaders: true, legacyHeaders: false });

app.get('/api/health', (req,res)=>res.json({ok:true, service:'A Pharma ERP API', version:'1.1.0'}));

app.post('/api/auth/login', loginLimiter, async (req,res)=>{
  try {
    const { username, password } = req.body||{};
    if (!username || !password || typeof username !== 'string' || typeof password !== 'string')
      return res.status(400).json({error:'Username and password required'});
    const result = await login(username.slice(0,60), password.slice(0,200));
    if (!result) return res.status(401).json({error:'Invalid credentials'});
    res.json({ token: signToken(result.user), refreshToken: result.refreshToken, user: result.user });
  } catch(e){ logError('login', e); res.status(500).json({error:'Login failed'}); }
});

app.post('/api/auth/refresh', async (req,res)=>{
  try {
    const r = await refresh(req.body?.refreshToken);
    if (!r) return res.status(401).json({error:'Session expired'});
    res.json({ token: signToken(r.user), refreshToken: r.refreshToken, user: r.user });
  } catch(e){ logError('refresh', e); res.status(500).json({error:'Refresh failed'}); }
});

app.post('/api/auth/logout', async (req,res)=>{
  try { await logout(req.body?.refreshToken); res.json({ok:true}); }
  catch(e){ res.status(500).json({error:'Logout failed'}); }
});

app.get('/api/auth/me', authMiddleware, async (req,res)=>{
  const { one } = await import('./db.js');
  const user = await one(`select u.user_id,u.username,u.full_name,u.role_id,r.role_name,u.branch_id,u.is_active
     from sec_user u join sec_role r on r.role_id=u.role_id where u.user_id=:id`,{id:req.user.uid});
  res.json({user});
});

const USERNAME_RE = /^[A-Za-z0-9_.\-]{3,30}$/;
const passwordPolicy = p => typeof p === 'string' && p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p);

// self-service: change own username and/or password (current password required)
app.post('/api/auth/change-credentials', authMiddleware, async (req,res)=>{
  try {
    const { one, q } = await import('./db.js');
    const b = req.body || {};
    const uid = req.user.uid;
    const acct = await one(`select user_id, username, password_hash, is_active from sec_user where user_id=:id`, { id: uid });
    if (!acct || acct.is_active !== 'Y') return res.status(401).json({ error: 'Account not active' });
    if (!(await verifyPassword(acct.username, b.current_password, acct.password_hash)))
      return res.status(400).json({ error: 'Current password is incorrect' });

    const sets = []; const binds = { id: uid };
    const newUser = String(b.new_username || '').trim();
    if (newUser && newUser.toLowerCase() !== String(acct.username).toLowerCase()) {
      if (!USERNAME_RE.test(newUser)) return res.status(400).json({ error: 'Username must be 3-30 chars: letters, digits, _ . -' });
      const dup = await one(`select user_id from sec_user where upper(username)=upper(:u) and user_id<>:id`, { u: newUser, id: uid });
      if (dup) return res.status(409).json({ error: 'Username already taken' });
      sets.push('username=:nu'); binds.nu = newUser;
    }
    if (b.new_password) {
      if (b.new_password !== b.confirm_password) return res.status(400).json({ error: 'New passwords do not match' });
      if (!passwordPolicy(b.new_password)) return res.status(400).json({ error: 'Password must be at least 8 characters with letters and numbers' });
      sets.push('password_hash=:ph', `password_changed_date=systimestamp`); binds.ph = hashPassword(b.new_password);
    }
    if (!sets.length) return res.status(400).json({ error: 'Nothing to change' });

    await q(`update sec_user set ${sets.join(',')} where user_id=:id`, binds);
    await revokeUserSessions(uid);
    await auditLog(acct.username, 'UPDATE', 'SECURITY', 'SEC_USER', uid,
      `self-service credential change${binds.nu ? ` (username -> ${binds.nu})` : ''}${b.new_password ? ' (password changed)' : ''}`);
    const user = await getUserRow(uid);
    const refreshToken = await issueRefreshToken(uid);
    res.json({ ok: true, token: signToken(user), refreshToken, user });
  } catch(e){ logError('change-credentials', e); res.status(500).json({error:'Could not update credentials'}); }
});

app.get('/api/events', sseHandler);
app.use('/api', apiLimiter, authMiddleware);
mountRoutes(app);

app.use((req,res)=>res.status(404).json({error:'Not found'}));
app.use((err,req,res,next)=>{
  logError(`${req.method} ${req.path}`, err);
  res.status(500).json({error:'An unexpected error occurred. Please try again.'});
});
const port = process.env.PORT||3000;
app.listen(port,()=>console.log(`A Pharma ERP API on http://localhost:${port}`));
