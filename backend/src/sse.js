import { verifyToken } from './auth.js';

const clients = new Set();
let heartbeat = null;

export function emitChange(area = 'data') {
  const msg = `data: ${JSON.stringify({ area, ts: Date.now() })}\n\n`;
  for (const res of clients) {
    try { res.write(msg); } catch { clients.delete(res); }
  }
}

// GET /api/events?token=<jwt>  (EventSource cannot send Authorization header)
export function sseHandler(req, res) {
  const p = verifyToken(String(req.query.token || ''));
  if (!p) return res.status(401).json({ error: 'Unauthorized' });

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.write(`data: ${JSON.stringify({ area: 'connected', ts: Date.now() })}\n\n`);
  clients.add(res);

  const ka = setInterval(() => { try { res.write(':ka\n\n'); } catch {} }, 25000);
  req.on('close', () => { clearInterval(ka); clients.delete(res); });
}
