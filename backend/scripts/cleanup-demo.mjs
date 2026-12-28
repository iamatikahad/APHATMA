// Demo/test data cleanup — preserves config, genuine masters, real users.
// Deletes ONLY transactional data + records matching test patterns.
// Keeps: org_* config, sec_* (except test user), fin_account, fin_expense_category,
//        fin_payment_method (standard), fin_fiscal_year 2026-27,
//        genuine masters (Napa 500 mg, Paracetamol, beximco), supplier 'Atik',
//        user 'anis' + seeded role accounts.
// Usage: node scripts/cleanup-demo.mjs [--dry-run]
import oracledb from 'oracledb';
import 'dotenv/config';

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
const dry = process.argv.includes('--dry-run');

const conn = await oracledb.getConnection({
  user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  connectString: process.env.DB_CONNECT_STRING,
});

// ordered child-first per the actual FK map — do NOT reorder
const PLAN = [
  // --- sales chain ---
  ['SAL_RETURN_D', null], ['SAL_RETURN_H', null], ['SAL_DETAIL', null], ['SAL_PAYMENT', null], ['SAL_HEADER', null],
  // --- purchase chain ---
  ['PUR_RETURN_D', null], ['PUR_RETURN_H', null], ['PUR_DETAIL', null], ['PUR_HEADER', null],
  // --- party payments ---
  ['PAR_PAYMENT', null],
  // --- inventory (adjust details -> headers -> ledger -> stock -> batches) ---
  ['INV_ADJUST_D', null], ['INV_ADJUST_H', null], ['INV_LEDGER', null], ['INV_STOCK', null], ['INV_BATCH', null],
  // --- finance ---
  ['FIN_JOURNAL_D', null], ['FIN_JOURNAL_H', null], ['FIN_EXPENSE', null],
  // --- HR ---
  ['HR_SALARY', null], ['HR_EMPLOYEE', null],
  // --- logs & sessions ---
  ['AUD_LOG', null], ['SEC_REFRESH_TOKEN', null],
  // --- party masters: all current rows are test-pattern except supplier 'Atik' ---
  ['PAR_CUSTOMER', null],
  ['PAR_SUPPLIER', `supplier_name <> 'Atik'`],
  // --- medicine masters: keep MED_ID 41 (Napa 500 mg) ---
  ['MED_MST', `med_id <> 41`],
  // --- product lookup masters: keep genuine rows, delete Test* patterns ---
  ['MED_GENERIC', `generic_name like 'Test%'`],
  ['MED_MANUFACTURER', `manufacturer_name like 'Test%'`],
  ['MED_CATEGORY', `category_name like 'Test%'`],
  ['MED_UNIT', `unit_name like 'Test%'`],
  ['MED_DOSAGE_FORM', `dosage_form like 'Test%'`],
  // --- config masters with test rows ---
  ['FIN_PAYMENT_METHOD', `method_name like 'Test%'`],
  ['ORG_REASON', `reason_name like 'Test%'`],
  // --- test fiscal years (keep 2026-27 OPEN) ---
  ['FIN_FISCAL_YEAR', `fy_code <> '2026-27'`],
  // --- test user (LAST: referenced by SAL_HEADER/SEC_REFRESH_TOKEN, already cleared) ---
  ['SEC_USER', `username = 'testuser1b'`],
];

const counts = [];
try {
  for (const [table, where] of PLAN) {
    const w = where ? ` where ${where}` : '';
    const before = (await conn.execute(`select count(*) c from ${table}${w}`)).rows[0].C;
    if (dry) { counts.push(`${table}: would delete ${before}`); continue; }
    const r = await conn.execute(`delete from ${table}${w}`);
    counts.push(`${table}: deleted ${r.rowsAffected} (matched ${before})`);
  }
  if (dry) { console.log(counts.join('\n')); console.log('\nDRY RUN — nothing deleted.'); }
  else {
    await conn.commit();
    console.log(counts.join('\n'));
    console.log('\nCOMMITTED.');
  }
} catch (e) {
  await conn.rollback();
  console.log('FAILED — rolled back:', e.message);
  process.exitCode = 1;
} finally { await conn.close(); }
