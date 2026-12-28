# A Pharma ERP — Production Configuration Guide

Developed by **Kignature LLC** · Product: A Pharma ERP · Version 1.1.0 Enterprise

## 1. Prerequisites

| Component | Requirement |
|---|---|
| Oracle Database | 19c or later, service `orcl` on `localhost:1521` |
| Schema | `APHARMA` (created by `db/00-01` scripts) |
| Node.js | 20.x or later (tested on v24) |
| OS | Windows (start.bat/stop.bat) or Linux/macOS (start.sh) |

## 2. Database setup

Run as SYS/SYSTEM, then as APHARMA — see `db/README` order:

```
db/sql.sh / 00_create_user.sql        # SYS: create APHARMA user
db/sql.sh / 01b_grants.sql            # SYS: grants
db/sql.sh APHARMA/apharma 10_schema.sql
db/sql.sh APHARMA/apharma 10b_schema_patch.sql
db/sql.sh APHARMA/apharma 20_pkg_util.sql ... 25_pkg_security.sql
db/sql.sh APHARMA/apharma 26_pkg_auth_patch.sql 26b_fix.sql
db/sql.sh APHARMA/apharma 30_seed.sql 30b_seed2.sql
db/sql.sh APHARMA/apharma 31_upgrade.sql 31b_seed_masters.sql
```

Verify: all packages `VALID` in `user_objects`.

## 3. Backend configuration (`backend/.env`)

```ini
DB_USER=APHARMA
DB_PASSWORD=<schema password>
DB_CONNECT_STRING=localhost:1521/orcl
JWT_SECRET=<long random string, min 32 chars>
JWT_EXPIRES=12h
PORT=3000
CORS_ORIGIN=http://localhost:5173        # comma-separated list allowed
```

Security notes:
- **Never commit `.env`.** It is git-ignored.
- `JWT_SECRET` must be changed from the dev default in any shared environment.
- The API uses `oracledb` **thin mode** — no Oracle Instant Client required.
- Connection pool: min 1 / max 8 (tune `poolMax` in `src/db.js` for concurrency).

### Security features enabled
- `helmet` HTTP security headers
- Login rate limit: 20 attempts / 15 min per IP (`express-rate-limit`)
- General API rate limit: 600 req/min per IP
- JWT access tokens (12 h) + rotating refresh tokens stored hashed (SHA-256) in `SEC_REFRESH_TOKEN`, 7-day TTL, single-use rotation
- Passwords hashed inside `PKG_SECURITY.authenticate` — never stored or logged in plain text
- Centralized error handler returns sanitized messages; Oracle errors are mapped to friendly text in `src/logger.js` and details written to `backend/server.log`
- Role-based access enforced server-side via `sec_role`/`sec_permission`

## 4. Frontend configuration (`frontend/.env`)

```ini
VITE_API_URL=http://localhost:3000
```

Production build:

```bash
cd frontend
npm ci
npm run build        # outputs frontend/dist
```

Serve `dist/` with any static host or reverse proxy (nginx/IIS). For a single-URL deployment, proxy `/api` to `localhost:3000` and set `VITE_API_URL=/api` is not supported — keep absolute API URL or add a proxy rule at build time.

## 5. Running

- Dev: `start.bat` (Windows) or `./start.sh`
- Backend only: `cd backend && npm start`
- Frontend dev: `cd frontend && npm run dev`
- Stop: `stop.bat`

## 6. Default accounts

| User | Password | Role |
|---|---|---|
| admin | admin123 | ADMIN |
| manager | manager123 | MANAGER |
| pharmacist | pharma123 | PHARMACIST |
| cashier | cashier123 | CASHIER |
| accountant | acc123 | ACCOUNTANT |

**Change all default passwords before production use** (Admin → Users).

## 7. Health checks

- `GET http://localhost:3000/api/health` → `{"ok":true,...}`
- Oracle connectivity is verified implicitly on first API call; check `backend/server.log` for ORA errors.
