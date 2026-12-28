# Backup & Recovery — A Pharma ERP

## What to back up

1. **Oracle schema `APHARMA`** — all business data (authoritative).
2. **Application code** — `backend/`, `frontend/`, `db/` (source of truth for rebuild).
3. **`backend/.env`** — contains DB password and JWT secret (store securely, e.g. password manager).

## Recommended: Oracle Data Pump (schema export)

Run from the DB server as a user with `DATA_PUMP_DIR` access:

```sql
-- one-time: create a directory object (as SYS)
create or replace directory DATA_PUMP_DIR as 'C:\apharma_backups';
grant read, write on directory DATA_PUMP_DIR to APHARMA;
```

```bash
expdp APHARMA/apharma directory=DATA_PUMP_DIR dumpfile=apharma_$(date +%Y%m%d).dmp schemas=APHARMA logfile=apharma_exp.log
```

Schedule daily via Windows Task Scheduler / cron. Keep at least 7 daily + 4 weekly dumps off-machine.

## Alternative: RMAN

If the whole `orcl` database is backed up already, schema-level recovery is:

```sql
impdp APHARMA/apharma directory=DATA_PUMP_DIR dumpfile=apharma_YYYYMMDD.dmp schemas=APHARMA table_exists_action=replace
```

## Code backup

The entire app is reproducible from the project folder:

- `db/` — schema + packages + seed (rebuilds the database from scratch)
- `backend/`, `frontend/` — application source
- `docs/` — this documentation

A zipped copy of the project folder + a Data Pump dump = full recovery.

## Restore procedure

1. Ensure Oracle 19c is running.
2. Recreate the schema if needed (`db/00-01` scripts as SYS).
3. `impdp` the latest dump into `APHARMA` (or re-run all `db/` scripts for a clean rebuild).
4. Restore `backend/.env` and `frontend/.env`.
5. `npm ci` in `backend/` and `frontend/`, `npm run build` (frontend), `npm start` (backend).
6. Verify: `GET /api/health`, login as admin, open Dashboard.

## Point-in-time notes

- All financial/inventory writes go through PL/SQL packages in a single transaction — a failed sale/purchase rolls back completely (stock, journal, payments).
- Audit trail is preserved in `AUD_LOG`; do not truncate it during normal operations.
- Test restores quarterly.
