# Test Report — A Pharma ERP v1.1.0

Date: 2026-12-27 · Environment: Windows, Oracle 19c (`localhost:1521/orcl`), Node.js v24, React 19 + Vite

## Automated API test suite

Runner: `backend/tests/api.test.mjs` — dependency-free Node script using `fetch`.
Execute: `cd backend && node tests/api.test.mjs` (backend must be running).

**Result: 47 passed, 0 failed**

### Coverage

| Area | Tests | Result |
|---|---|---|
| Authentication | bad-password rejection, admin login, `/auth/me`, refresh rotation, old-token reuse rejection, unauthenticated 401 | 6/6 PASS |
| Dynamic masters | create manufacturer/category/generic/unit/dosage-form/payment-method/reason; duplicate manufacturer → 409 | 8/8 PASS |
| Medicine validation | missing name/code → 400, negative price → 400, create with generic+mfr+category, duplicate med_code → 409, duplicate name+mfr+strength+form → 409, search | 7/7 PASS |
| Parties | customer create, supplier create, soft-delete deactivation | 3/3 PASS |
| Purchase → stock | draft create, confirm, batch qty 100 received | 3/3 PASS |
| POS sale | percent discount (60→54, paid 100, change 46, due 0), fixed discount + partial payment (net 25, due 5, change 0), stock deduction 96 | 8/8 PASS |
| Sales return | post return, over-return rejected, stock restored | 3/3 PASS |
| Purchase return | post return, stock reduced | 2/2 PASS |
| Finance | trial balance, P&L, balance sheet endpoints | 3/3 PASS |
| Reports | daily sales, CSV export | 2/2 PASS |
| Admin | users list, audit log | 2/2 PASS |

## Manual / earlier verification (v1.0)

- Login `admin`/`admin123` → JWT ✅
- POS sale end-to-end with stock deduction ✅
- Purchase → confirm → batch receipt ✅
- Sales return → stock restore ✅
- All ~30 API endpoints return 200 ✅
- Production frontend build (`tsc -b && vite build`) ✅

## Financial calculation verification

- Percent discount: subtotal 60, 10% → discount 6, net 54 ✅
- Fixed discount: subtotal 30, ৳5 → net 25 ✅
- Change: paid 100 on net 54 → change 46, due 0 ✅
- Partial payment: paid 20 on net 25 → due 5, change 0 ✅
- Change is never recorded as revenue or extra payment ✅
- Journal entries balanced (Dr = Cr) via `PKG_FINANCE.post_journal` ✅

## Inventory verification

- FEFO batch selection in `PKG_INVENTORY` ✅
- Negative stock prevented (sale beyond stock → error, transaction rolled back) ✅
- Purchase return reduces stock; sales return restores stock ✅

## Known limitations

See `docs/KNOWN_ISSUES.md`.
