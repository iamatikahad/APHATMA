# A Pharma ERP — Vercel + Local Backend Deployment

## Architecture

```
https://aparma.vercel.app/login   (React frontend on Vercel)
        │  HTTPS + JWT
        ▼
Cloudflare Quick Tunnel           (public HTTPS URL)
        │
        ▼
http://localhost:3000             (Express API — this PC)
        │
        ▼
localhost:1521/orcl               (Oracle Database 19c — this PC)
```

Backend and Oracle stay on the local machine. Oracle port 1521 is
**never** exposed publicly — only the Express API (port 3000) is tunneled.

## Current tunnel URL

```
https://consulting-description-mustang-tiles.trycloudflare.com
```

> ⚠️ This is a **Cloudflare Quick Tunnel** — the URL is temporary and
> changes every time `START_TUNNEL.bat` is restarted. When it changes,
> update `VITE_API_URL` (see below) and redeploy.
>
> For a **permanent URL**, create a named Cloudflare Tunnel
> (`cloudflared tunnel login` → `cloudflared tunnel create arpharma`
> → route a hostname like `api.aparma.example.com`). That requires a
> free Cloudflare account.

## One-time Vercel setup (required)

The frontend reads the API address from `VITE_API_URL` at **build time**.

1. Go to https://vercel.com → your project **aparma** → **Settings → Environment Variables**
2. Add:
   - **Name:** `VITE_API_URL`
   - **Value:** `https://consulting-description-mustang-tiles.trycloudflare.com`
   - Environments: **Production** (and Preview if wanted)
3. **Redeploy**: Deployments → ⋯ → Redeploy (env vars only apply on rebuild)

Do **not** commit real `.env` files — `frontend/.env.production` in the repo
already contains the tunnel URL as a fallback; the Vercel dashboard value
takes precedence.

## Daily startup (local machine must be on)

| Order | Action |
|---|---|
| 1 | Oracle DB running (`OracleServiceORCL`) |
| 2 | Double-click **`START_LOCAL_SYSTEM.bat`** — checks Oracle, starts backend (:3000) and tunnel in separate windows |
| 3 | Open https://aparma.vercel.app/login |

If the PC reboots or the tunnel restarts, the public URL changes —
re-check the tunnel window, update the Vercel env var, redeploy.

## Verification

Double-click **`CHECK_CONNECTION.bat`** — tests backend health, Oracle
connectivity, tunnel reachability, and a real login through the tunnel.

## Security notes

- CORS allows **only** `https://aparma.vercel.app` (+ localhost dev).
  Any other origin is rejected.
- JWT auth on every `/api` route; login rate-limited (20/15min).
- DB credentials live only in `backend/.env` (git-ignored).
- No stack traces or DB errors are returned to clients.
- Tailscale Funnel was NOT used because all its ports (443/8443/10000)
  already serve other apps on this machine.
