# A Pharma ERP

Complete retail pharmacy ERP — **Developed by Kignature LLC** · Enterprise Edition v1.1.0
React + Node.js/Express + Oracle Database 19c.

© 2026 Kignature LLC. All Rights Reserved. · Powered by Kignature LLC

## Stack
- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS, TanStack Query, React Hook Form, Recharts, Lucide icons
- **Backend**: Node.js, Express, `oracledb` (thin mode — no Instant Client needed), JWT auth + refresh-token rotation, helmet, rate limiting, PL/SQL business packages
- **Database**: Oracle 19c, schema `APHARMA` — batch/FEFO inventory, double-entry accounting, audit logging

## Quick start (Windows)
1. Ensure Oracle 19c is running (`localhost:1521/orcl`) and the `APHARMA` schema exists (see `db/`).
2. `start.bat` — launches backend (:3000) and frontend (:5173), opens the app.
3. `stop.bat` — stops both.

Linux/macOS: `./start.sh`

## URLs & credentials
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000 (`/api/health`)
- Login: `admin` / `admin123` (also: manager/manager123, cashier/cashier123, pharmacist/pharma123, accountant/acc123)

## Modules
Dashboard (live KPIs + charts) · POS billing (barcode scan, FEFO, %/fixed discount, split payments, change/due) · A4 invoice printing · Sales list + returns + cancel · Purchases/GRN + confirm + returns · Medicines CRUD + batch stock · Inventory (batch stock, ledger, valuation, expiry, low-stock, adjustments/transfer/damage write-offs) · Customers/Suppliers + statements + payments · Expenses · Finance (journal, trial balance, GL, P&L, balance sheet, cash/bank books) · 15 database reports + CSV export · Users/Roles/Permissions · Audit log · Company/invoice settings · Masters (categories, manufacturers, generics, units, dosage forms, payment methods, reasons, branches, warehouses, expense categories, COA)

## Dynamic master data
Every dropdown supports **inline "+ Add New"** — new manufacturers, categories, generics, units, dosage forms, customers, suppliers, expense categories and payment methods can be created without leaving the current form. Masters are also managed under **Admin → Masters** with search, pagination and safe deactivation.

## Testing
```bash
cd backend && node tests/api.test.mjs   # 47 automated API tests
cd frontend && npm run build            # production build check
```
See `docs/TEST_REPORT.md` for the full report.

## Documentation
- `docs/PRODUCTION.md` — production configuration guide
- `docs/BACKUP_RECOVERY.md` — backup & restore procedures
- `docs/TEST_REPORT.md` — automated test results
- `docs/KNOWN_ISSUES.md` — limitations and operational notes

## Configuration
- `backend/.env` — DB_USER, DB_PASSWORD, DB_CONNECT_STRING, JWT_SECRET, PORT
- `frontend/.env` — VITE_API_URL
- See `.env.example` files.

## Database
SQL scripts in `db/` (run as SYS then APHARMA): `00/01` user setup, `10` schema, `20-26` PL/SQL packages, `30` seed, `31` upgrade (generics/payment-methods/reasons/refresh tokens).
Business logic lives in PL/SQL packages: PKG_UTIL, PKG_INVENTORY (FEFO), PKG_FINANCE (journals), PKG_PURCHASE, PKG_SALES, PKG_SECURITY — all writes go through them in one transaction.

## Backup
See `docs/BACKUP_RECOVERY.md` — Oracle Data Pump schema export + code backup.
