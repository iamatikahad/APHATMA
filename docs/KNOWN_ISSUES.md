# Known Issues & Limitations — A Pharma ERP v1.1.0

## Functional limitations

1. **Concurrent-sale stress test not automated.** Row locking (`FOR UPDATE`) is used in `PKG_INVENTORY`/`PKG_SALES`, but a dedicated multi-client oversell test was not run. Recommend a manual 2-terminal test before go-live.
2. **Thermal (80mm/58mm) printing** — invoice prints via browser `window.print()` on A4. Thermal-width CSS (`@media print` width rules) exists but dedicated 80mm roll layout is not separately templated.
3. **Barcode scanner** — works as keyboard-wedge input (scanner types + Enter). No camera-based scanning.
4. **Offline mode** — none; the app requires the backend + Oracle to be reachable.
5. **Multi-branch consolidation reports** — data is branch-tagged, but consolidated multi-branch P&L is not a separate report.
6. **Unit/dosage-form masters have no `status` column** — they cannot be deactivated, only deleted (DB FK blocks delete when referenced).
7. **Reason master types** are `RETURN / ADJUST / EXPENSE` (DB check constraint). Return reason on sales/purchase returns is currently free text, not yet linked to `ORG_REASON` IDs.
8. **CSV export** is available for reports; no XLSX/PDF export.
9. **Frontend chunk size** ~900 kB (single bundle). Code-splitting is a future optimization.
10. **Dark theme** not implemented (light theme only).

## Operational notes

- Login rate limit is per-IP in-memory: 20 attempts / 15 min. Restarting the backend resets counters.
- Refresh tokens: 7-day TTL, rotation on every use, stored SHA-256 hashed. Old tokens are revoked immediately.
- `JWT_SECRET` default in `backend/.env` is a dev value — **must be changed for production**.
- Default user passwords (`admin/admin123` etc.) must be changed before production use.
- Oracle errors are sanitized for API consumers; full detail is in `backend/server.log`.

## Resolved during this upgrade

- ORA-01400 on party create (missing `customer_code`/`supplier_code`) → auto-generated via `PKG_UTIL.next_doc_no`
- ORA-14551 when generating doc numbers inside SELECT → moved to PL/SQL block with OUT bind
- Duplicate master entries → case-insensitive trim validation + DB unique constraints → HTTP 409
- Hard deletes on masters → soft deactivation (`status='I'` / `is_active='N'`)
- Unbound PL/SQL parameters on medicine create → explicit bind map with defaults
- Bad login returned HTTP 500 → now 401 (ORA-20500 mapped)
- Refresh token not wired in frontend → rotation + transparent retry implemented
