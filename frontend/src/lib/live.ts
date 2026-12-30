import { BASE, getToken } from './api';

// Real-time sync: one SSE connection per app; subscribers get a debounced
// "something changed" ping. List views refetch via react-query — form inputs
// and cart state are local useState and are never touched.

type Handler = () => void;
const handlers = new Set<Handler>();
let es: EventSource | null = null;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let started = false;
let pending = false;

function schedule() {
  if (pending) return;
  pending = true;
  setTimeout(() => {
    pending = false;
    handlers.forEach(h => { try { h(); } catch {} });
  }, 400);
}

function connect() {
  const token = getToken();
  if (!token) { // not logged in yet — retry shortly (login may happen any time)
    if (retryTimer) clearTimeout(retryTimer);
    retryTimer = setTimeout(connect, 10000);
    return;
  }
  es?.close();
  es = new EventSource(`${BASE}/api/events?token=${encodeURIComponent(token)}`);
  es.onmessage = schedule;
  es.onerror = () => {
    // EventSource auto-retries on network errors. If the server rejected us
    // (expired token -> HTTP 401 -> CLOSED), reconnect with a fresh token.
    if (es && es.readyState === EventSource.CLOSED) {
      if (retryTimer) clearTimeout(retryTimer);
      retryTimer = setTimeout(connect, 5000);
    }
  };
}

export function subscribeLive(h: Handler): () => void {
  handlers.add(h);
  if (!started) { started = true; connect(); }
  return () => { handlers.delete(h); };
}
