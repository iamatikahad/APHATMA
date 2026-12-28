# A Pharma ERP — Vercel + Local Backend Deployment (Tailscale Funnel)

## Architecture

```
Any browser, anywhere in the world
   https://aparma.vercel.app/login   (React frontend on Vercel)
        │  HTTPS + JWT
        ▼
Tailscale Funnel (PUBLIC HTTPS, valid TLS cert)
   https://desktop-k5lur68.tail6f0eda.ts.net:10000/apharma
        │  (path-mounted: /apharma is stripped, backend sees /api/...)
        ▼
http://localhost:3000             (Express API — this laptop)
        │
        ▼
localhost:1521/orcl               (Oracle Database 19c — this laptop)
```

- Backend and Oracle stay on the local machine.
- Oracle port 1521 is **never** exposed — only the Express API is proxied.
- Tailscale Funnel is **public** — reachable from any device, no Tailscale
  client required. Security is enforced by JWT auth + login rate limiting +
  CORS allowlist on the backend.

## Tailscale Funnel endpoint (verified)

```
https://desktop-k5lur68.tail6f0eda.ts.net:10000/apharma
```

- Machine: `desktop-k5lur68`, tailnet `tail6f0eda.ts.net`
- Tailscale IP: `100.74.157.72`
- Funnel config: `--https=10000 --set-path=/apharma → http://localhost:3000`
  (path mount — persists across reboots via `tailscale serve` config)
- The other three Funnel ports are untouched:
  - `:443` → `127.0.0.1:4001` (other project — currently not running)
  - `:8443` → `127.0.0.1:4000` (other project — currently not running)
  - `:10000/` → `127.0.0.1:4003` (other project — currently not running)
- `:8444` tailnet-only Serve → `:3000` still exists as a fallback.

## Vercel setup

The frontend reads `VITE_API_URL` at **build time** (see `src/lib/api.ts`).

1. https://vercel.com → project **aparma** → **Settings → Environment Variables**
2. Set:
   - **Name:** `VITE_API_URL`
   - **Value:** `https://desktop-k5lur68.tail6f0eda.ts.net:10000/apharma`
   - Environments: **Production**
   - (If a `VITE_API_URL` var already exists with the old `:8444` value,
     UPDATE it — dashboard vars override `frontend/.env.production`.)
3. **Redeploy**: Deployments → ⋯ → Redeploy

`frontend/.env.production` in the repo contains the same URL as a
fallback for local `vite build`; the Vercel dashboard value wins.

## Daily startup (laptop must be on & awake)

| Order | Action |
|---|---|
| 1 | Oracle running (`OracleServiceORCL`) |
| 2 | Double-click **`START_LOCAL_SYSTEM.bat`** — checks Tailscale+Oracle, starts backend (:3000), configures Funnel (`:10000/apharma`) |
| 3 | Open https://aparma.vercel.app/login from **any** device |

`START_TUNNEL.bat` re-applies the Funnel alone; `START_BACKEND.bat` starts
just the API; `CHECK_CONNECTION.bat` verifies the whole chain.

## What happens when the laptop is off / offline

- Vercel still serves the frontend, but **all API calls fail** — the site
  shows "Cannot reach the server". This is inherent: the database and
  backend live on this machine. There is no cloud fallback.
- When the laptop wakes: run `START_LOCAL_SYSTEM.bat` (or just ensure
  Oracle + backend + Tailscale are running — the Funnel config persists).

## Security

- CORS allows **only** `https://aparma.vercel.app` + localhost dev origins.
- Valid Tailscale-issued TLS cert (no browser warnings).
- JWT auth on every `/api` route; login rate-limited (20 attempts / 15 min).
- DB credentials only in `backend/.env` (git-ignored).
- No Cloudflare anywhere in this setup.
