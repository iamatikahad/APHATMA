# A Pharma ERP — Vercel + Local Backend Deployment (Tailscale)

## Architecture

```
Browser on a Tailscale-connected device
   https://aparma.vercel.app/login   (React frontend on Vercel)
        │  HTTPS + JWT
        ▼
Tailscale Serve (tailnet-only, valid TLS cert)
   https://desktop-k5lur68.tail6f0eda.ts.net:8444
        │
        ▼
http://localhost:3000             (Express API — this laptop)
        │
        ▼
localhost:1521/orcl               (Oracle Database 19c — this laptop)
```

- Backend and Oracle stay on the local machine.
- Oracle port 1521 is **never** exposed — only the Express API is proxied.
- Tailscale Serve is **tailnet-only** — NOT Funnel, NOT public.
  Devices without Tailscale cannot reach the API at all.

## Tailscale Serve endpoint (verified)

```
https://desktop-k5lur68.tail6f0eda.ts.net:8444
```

- Machine: `desktop-k5lur68`, tailnet `tail6f0eda.ts.net`
- Tailscale IP: `100.74.157.72`
- Serve config: `--https=8444 → http://localhost:3000` (persists across reboots)
- Ports 443/8443/10000 are used by other apps' Funnel configs — untouched.

## ⚠️ Required: the browser device must be on Tailscale

The Vercel frontend runs in the **user's browser**, not on Vercel's servers.
The API hostname `*.ts.net` only resolves inside your tailnet.

- ✅ Works: phone/laptop/PC signed into the same Tailscale account
- ❌ Fails: any device without Tailscale → DNS won't resolve /
  connection refused. This is intentional (private network).

To add a device: install Tailscale → sign in with the same account.

## One-time Vercel setup

The frontend reads `VITE_API_URL` at **build time** (see `src/lib/api.ts`).

1. https://vercel.com → project **aparma** → **Settings → Environment Variables**
2. Add:
   - **Name:** `VITE_API_URL`
   - **Value:** `https://desktop-k5lur68.tail6f0eda.ts.net:8444`
   - Environments: **Production**
3. **Redeploy**: Deployments → ⋯ → Redeploy

`frontend/.env.production` in the repo contains the same URL as a
fallback for local `vite build`; the Vercel dashboard value wins.

## Daily startup (laptop must be on & awake)

| Order | Action |
|---|---|
| 1 | Oracle running (`OracleServiceORCL`) |
| 2 | Double-click **`START_LOCAL_SYSTEM.bat`** — checks Tailscale+Oracle, starts backend (:3000), configures Serve (:8444) |
| 3 | On a Tailscale device, open https://aparma.vercel.app/login |

`START_TUNNEL.bat` re-applies Serve alone; `START_BACKEND.bat` starts
just the API; `CHECK_CONNECTION.bat` verifies the whole chain.

## Security

- CORS allows **only** `https://aparma.vercel.app` + localhost dev origins.
- Valid Let's-Encrypt-style cert from Tailscale (no browser warnings).
- JWT auth on every `/api` route; login rate-limited.
- DB credentials only in `backend/.env` (git-ignored).
- No Cloudflare anywhere in this setup.
