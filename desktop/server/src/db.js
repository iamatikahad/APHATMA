import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));
// DB lives in user app-data so it survives app updates
export function resolveDbPath(){
  if (process.env.ARPHARMA_DB) return process.env.ARPHARMA_DB;
  const base = process.env.APPDATA || process.env.HOME || '.';
  return path.join(base, 'ARPharma', 'data', 'arpharma.db');
}

export const DB_PATH = resolveDbPath();
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

const now = `datetime('now')`;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS sec_user(user_id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE NOT NULL, password_hash TEXT, full_name TEXT, role_id INTEGER, branch_id INTEGER, email TEXT, phone TEXT, is_active TEXT DEFAULT 'Y', last_login TEXT, created_by TEXT, created_date TEXT DEFAULT (datetime('now')), password_changed_date TEXT);
CREATE TABLE IF NOT EXISTS sec_role(role_id INTEGER PRIMARY KEY AUTOINCREMENT, role_name TEXT UNIQUE, description TEXT);
CREATE TABLE IF NOT EXISTS sec_permission(perm_id INTEGER PRIMARY KEY AUTOINCREMENT, perm_code TEXT UNIQUE, perm_name TEXT, module TEXT);
CREATE TABLE IF NOT EXISTS sec_role_permission(role_id INTEGER, perm_id INTEGER, PRIMARY KEY(role_id,perm_id));
CREATE TABLE IF NOT EXISTS sec_refresh_token(token_id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, token_hash TEXT, expires_at TEXT, revoked TEXT DEFAULT 'N', created_date TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS aud_log(log_id INTEGER PRIMARY KEY AUTOINCREMENT, event_date TEXT DEFAULT (datetime('now')), username TEXT, action TEXT, module TEXT, entity TEXT, entity_id TEXT, details TEXT);
CREATE TABLE IF NOT EXISTS org_company(company_id INTEGER PRIMARY KEY AUTOINCREMENT, company_name TEXT, legal_name TEXT, logo_mime_type TEXT, address TEXT, phone TEXT, email TEXT, website TEXT, tax_id TEXT, currency_code TEXT DEFAULT 'BDT', currency_symbol TEXT DEFAULT '৳', invoice_prefix TEXT DEFAULT 'INV-', purchase_prefix TEXT DEFAULT 'PO-', return_prefix TEXT DEFAULT 'RET-', footer_message TEXT, near_expiry_days INTEGER DEFAULT 90, low_stock_default INTEGER DEFAULT 10, status TEXT DEFAULT 'A', business_reg_no TEXT, trade_license_no TEXT, country TEXT, time_zone TEXT, created_by TEXT, created_date TEXT DEFAULT (datetime('now')), updated_by TEXT, updated_date TEXT);
CREATE TABLE IF NOT EXISTS org_branch(branch_id INTEGER PRIMARY KEY AUTOINCREMENT, branch_code TEXT UNIQUE, branch_name TEXT, address TEXT, phone TEXT, email TEXT, is_head TEXT DEFAULT 'N', status TEXT DEFAULT 'A', created_by TEXT, created_date TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS org_warehouse(warehouse_id INTEGER PRIMARY KEY AUTOINCREMENT, branch_id INTEGER, warehouse_code TEXT UNIQUE, warehouse_name TEXT, is_default TEXT DEFAULT 'N', status TEXT DEFAULT 'A', created_by TEXT, created_date TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS org_invoice_setting(setting_id INTEGER PRIMARY KEY AUTOINCREMENT, company_id INTEGER, show_logo TEXT DEFAULT 'Y', show_customer TEXT DEFAULT 'Y', show_customer_phone TEXT DEFAULT 'Y', show_branch TEXT DEFAULT 'Y', show_tax TEXT DEFAULT 'N', show_discount TEXT DEFAULT 'Y', show_payment_method TEXT DEFAULT 'Y', show_paid TEXT DEFAULT 'Y', show_change TEXT DEFAULT 'Y', show_due TEXT DEFAULT 'Y', paper_size TEXT DEFAULT '80mm', print_margin TEXT DEFAULT '2mm', font_size TEXT DEFAULT '10', terms_text TEXT, created_date TEXT, updated_date TEXT);
CREATE TABLE IF NOT EXISTS org_reason(reason_id INTEGER PRIMARY KEY AUTOINCREMENT, reason_type TEXT, reason_name TEXT, status TEXT DEFAULT 'A', created_date TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS org_doc_sequence(doc_type TEXT, period TEXT, last_value INTEGER DEFAULT 0, PRIMARY KEY(doc_type,period));
CREATE TABLE IF NOT EXISTS fin_account(account_id INTEGER PRIMARY KEY AUTOINCREMENT, account_code TEXT UNIQUE, account_name TEXT, account_type TEXT, sub_type TEXT, parent_id INTEGER, is_group TEXT DEFAULT 'N', status TEXT DEFAULT 'A', created_by TEXT, created_date TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS fin_fiscal_year(fy_id INTEGER PRIMARY KEY AUTOINCREMENT, fy_code TEXT, start_date TEXT, end_date TEXT, status TEXT DEFAULT 'OPEN', opening_done TEXT DEFAULT 'N', close_je_id INTEGER, closed_by TEXT, closed_date TEXT, created_by TEXT, created_date TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS fin_payment_method(method_id INTEGER PRIMARY KEY AUTOINCREMENT, method_code TEXT UNIQUE, method_name TEXT, gl_sub_type TEXT, is_active TEXT DEFAULT 'Y', sort_order INTEGER DEFAULT 0, created_date TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS fin_expense_category(exp_cat_id INTEGER PRIMARY KEY AUTOINCREMENT, cat_name TEXT, gl_account_id INTEGER, status TEXT DEFAULT 'A');
CREATE TABLE IF NOT EXISTS fin_expense(exp_id INTEGER PRIMARY KEY AUTOINCREMENT, exp_no TEXT UNIQUE, exp_cat_id INTEGER, branch_id INTEGER, exp_date TEXT, amount REAL, payment_method TEXT, account_id INTEGER, description TEXT, created_by TEXT, created_date TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS fin_journal_h(je_id INTEGER PRIMARY KEY AUTOINCREMENT, je_no TEXT UNIQUE, je_date TEXT, narration TEXT, ref_type TEXT, ref_id INTEGER, ref_no TEXT, status TEXT DEFAULT 'POSTED', created_by TEXT, created_date TEXT DEFAULT (datetime('now')), reversed_je_id INTEGER);
CREATE TABLE IF NOT EXISTS fin_journal_d(je_dtl_id INTEGER PRIMARY KEY AUTOINCREMENT, je_id INTEGER, account_id INTEGER, dr_amount REAL DEFAULT 0, cr_amount REAL DEFAULT 0, narration TEXT);
CREATE TABLE IF NOT EXISTS med_generic(generic_id INTEGER PRIMARY KEY AUTOINCREMENT, generic_name TEXT UNIQUE, description TEXT, status TEXT DEFAULT 'A', created_date TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS med_category(category_id INTEGER PRIMARY KEY AUTOINCREMENT, category_name TEXT UNIQUE, description TEXT, status TEXT DEFAULT 'A', created_by TEXT, created_date TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS med_unit(unit_id INTEGER PRIMARY KEY AUTOINCREMENT, unit_name TEXT UNIQUE, description TEXT);
CREATE TABLE IF NOT EXISTS med_manufacturer(manufacturer_id INTEGER PRIMARY KEY AUTOINCREMENT, manufacturer_name TEXT UNIQUE, contact_person TEXT, phone TEXT, email TEXT, address TEXT, status TEXT DEFAULT 'A', created_by TEXT, created_date TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS med_dosage_form(dosage_form_id INTEGER PRIMARY KEY AUTOINCREMENT, dosage_form TEXT UNIQUE, description TEXT);
CREATE TABLE IF NOT EXISTS med_mst(med_id INTEGER PRIMARY KEY AUTOINCREMENT, med_code TEXT UNIQUE, barcode TEXT, med_name TEXT NOT NULL, generic_name TEXT, generic_id INTEGER, manufacturer_id INTEGER, category_id INTEGER, strength TEXT, dosage_form_id INTEGER, unit_id INTEGER, purchase_price REAL DEFAULT 0, sale_price REAL DEFAULT 0, reorder_level REAL DEFAULT 0, image_mime_type TEXT, description TEXT, status TEXT DEFAULT 'A', created_by TEXT, created_date TEXT DEFAULT (datetime('now')), updated_by TEXT, updated_date TEXT);
CREATE TABLE IF NOT EXISTS par_customer(customer_id INTEGER PRIMARY KEY AUTOINCREMENT, customer_code TEXT UNIQUE, customer_name TEXT NOT NULL, phone TEXT, phone2 TEXT, email TEXT, address TEXT, opening_balance REAL DEFAULT 0, opening_date TEXT, status TEXT DEFAULT 'A', created_by TEXT, created_date TEXT DEFAULT (datetime('now')), updated_by TEXT, updated_date TEXT);
CREATE TABLE IF NOT EXISTS par_supplier(supplier_id INTEGER PRIMARY KEY AUTOINCREMENT, supplier_code TEXT UNIQUE, supplier_name TEXT NOT NULL, contact_person TEXT, phone TEXT, phone2 TEXT, email TEXT, address TEXT, opening_balance REAL DEFAULT 0, opening_date TEXT, opening_type TEXT DEFAULT 'PAYABLE', status TEXT DEFAULT 'A', created_by TEXT, created_date TEXT DEFAULT (datetime('now')), updated_by TEXT, updated_date TEXT);
CREATE TABLE IF NOT EXISTS par_payment(payment_id INTEGER PRIMARY KEY AUTOINCREMENT, party_type TEXT, party_id INTEGER, pay_date TEXT, amount REAL, payment_method TEXT, account_id INTEGER, reference_no TEXT, ref_type TEXT, ref_id INTEGER, narration TEXT, created_by TEXT, created_date TEXT DEFAULT (datetime('now')), is_refund TEXT DEFAULT 'N');
CREATE TABLE IF NOT EXISTS pur_header(pur_id INTEGER PRIMARY KEY AUTOINCREMENT, pur_no TEXT UNIQUE, supplier_id INTEGER, branch_id INTEGER, warehouse_id INTEGER, pur_date TEXT, status TEXT DEFAULT 'DRAFT', total_amount REAL DEFAULT 0, discount_type TEXT DEFAULT 'NONE', discount_value REAL DEFAULT 0, discount_amt REAL DEFAULT 0, net_amount REAL DEFAULT 0, paid_amount REAL DEFAULT 0, due_amount REAL DEFAULT 0, notes TEXT, grn_no TEXT, created_by TEXT, created_date TEXT DEFAULT (datetime('now')), confirmed_by TEXT, confirmed_date TEXT, cancelled_by TEXT, cancelled_date TEXT);
CREATE TABLE IF NOT EXISTS pur_detail(pur_dtl_id INTEGER PRIMARY KEY AUTOINCREMENT, pur_id INTEGER, med_id INTEGER, batch_no TEXT, expiry_date TEXT, mfg_date TEXT, qty REAL, purchase_rate REAL, discount REAL DEFAULT 0, tax REAL DEFAULT 0, amount REAL);
CREATE TABLE IF NOT EXISTS pur_return_h(pret_id INTEGER PRIMARY KEY AUTOINCREMENT, pret_no TEXT UNIQUE, pur_id INTEGER, supplier_id INTEGER, branch_id INTEGER, warehouse_id INTEGER, return_date TEXT, total_amount REAL, status TEXT, reason TEXT, created_by TEXT, created_date TEXT DEFAULT (datetime('now')), cash_amount REAL);
CREATE TABLE IF NOT EXISTS pur_return_d(pret_dtl_id INTEGER PRIMARY KEY AUTOINCREMENT, pret_id INTEGER, med_id INTEGER, batch_id INTEGER, qty REAL, rate REAL, amount REAL, pur_dtl_id INTEGER);
CREATE TABLE IF NOT EXISTS sal_header(sal_id INTEGER PRIMARY KEY AUTOINCREMENT, inv_no TEXT UNIQUE, branch_id INTEGER, warehouse_id INTEGER, customer_id INTEGER, cashier_id INTEGER, sale_date TEXT, status TEXT DEFAULT 'CONFIRMED', subtotal REAL DEFAULT 0, discount_type TEXT DEFAULT 'NONE', discount_value REAL DEFAULT 0, discount_amt REAL DEFAULT 0, net_amount REAL DEFAULT 0, paid_amount REAL DEFAULT 0, change_amount REAL DEFAULT 0, due_amount REAL DEFAULT 0, payment_method TEXT, notes TEXT, created_by TEXT, created_date TEXT DEFAULT (datetime('now')), cancelled_by TEXT, cancelled_date TEXT, cust_name TEXT, cust_phone TEXT);
CREATE TABLE IF NOT EXISTS sal_detail(sal_dtl_id INTEGER PRIMARY KEY AUTOINCREMENT, sal_id INTEGER, med_id INTEGER, batch_id INTEGER, batch_no TEXT, expiry_date TEXT, qty REAL, rate REAL, amount REAL);
CREATE TABLE IF NOT EXISTS sal_payment(salpay_id INTEGER PRIMARY KEY AUTOINCREMENT, sal_id INTEGER, pay_seq INTEGER, payment_method TEXT, account_id INTEGER, amount REAL, created_by TEXT, created_date TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS sal_return_h(sret_id INTEGER PRIMARY KEY AUTOINCREMENT, sret_no TEXT UNIQUE, sal_id INTEGER, customer_id INTEGER, branch_id INTEGER, return_date TEXT, total_amount REAL, refund_amount REAL, refund_method TEXT, status TEXT, reason TEXT, created_by TEXT, created_date TEXT DEFAULT (datetime('now')), cash_amount REAL);
CREATE TABLE IF NOT EXISTS sal_return_d(sret_dtl_id INTEGER PRIMARY KEY AUTOINCREMENT, sret_id INTEGER, sal_dtl_id INTEGER, med_id INTEGER, batch_id INTEGER, qty REAL, rate REAL, amount REAL);
CREATE TABLE IF NOT EXISTS inv_batch(batch_id INTEGER PRIMARY KEY AUTOINCREMENT, med_id INTEGER, batch_no TEXT, expiry_date TEXT, mfg_date TEXT, purchase_rate REAL, sale_price REAL, received_qty REAL, status TEXT DEFAULT 'A', created_by TEXT, created_date TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS inv_stock(stock_id INTEGER PRIMARY KEY AUTOINCREMENT, warehouse_id INTEGER, batch_id INTEGER, qty_on_hand REAL DEFAULT 0, updated_date TEXT);
CREATE TABLE IF NOT EXISTS inv_ledger(ledger_id INTEGER PRIMARY KEY AUTOINCREMENT, trans_date TEXT, trans_type TEXT, ref_type TEXT, ref_id INTEGER, ref_no TEXT, med_id INTEGER, batch_id INTEGER, warehouse_id INTEGER, qty REAL, rate REAL, balance_qty REAL, narration TEXT, created_by TEXT, created_date TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS inv_adjust_h(adj_id INTEGER PRIMARY KEY AUTOINCREMENT, adj_no TEXT UNIQUE, adj_date TEXT, branch_id INTEGER, warehouse_id INTEGER, adj_type TEXT, to_warehouse_id INTEGER, reason TEXT, status TEXT, created_by TEXT, created_date TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS inv_adjust_d(adj_dtl_id INTEGER PRIMARY KEY AUTOINCREMENT, adj_id INTEGER, med_id INTEGER, batch_id INTEGER, qty REAL, rate REAL);
CREATE TABLE IF NOT EXISTS manu_ledger(ledger_id INTEGER PRIMARY KEY AUTOINCREMENT, manufacturer_id INTEGER, txn_date TEXT, txn_type TEXT, ref_type TEXT, ref_id INTEGER, pur_id INTEGER, amount REAL, paid_amount REAL DEFAULT 0, due_amount REAL, narration TEXT, created_by TEXT, created_date TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS hr_employee(emp_id INTEGER PRIMARY KEY AUTOINCREMENT, emp_code TEXT UNIQUE, emp_name TEXT, designation TEXT, phone TEXT, join_date TEXT, basic_salary REAL, status TEXT DEFAULT 'A', created_by TEXT, created_date TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS hr_salary(sal_id INTEGER PRIMARY KEY AUTOINCREMENT, emp_id INTEGER, salary_month TEXT, gross_amount REAL, deduction REAL DEFAULT 0, net_amount REAL, pay_date TEXT, payment_method TEXT, status TEXT, accrual_je_id INTEGER, payment_je_id INTEGER, narration TEXT, created_by TEXT, created_date TEXT DEFAULT (datetime('now')), paid_by TEXT, paid_date TEXT);
`;

export function initDb(){
  db.exec(SCHEMA);
  seedIfEmpty();
  return db;
}

function seedIfEmpty(){
  const cnt = db.prepare('select count(*) n from sec_user').get().n;
  if (cnt > 0) return;
  const seedPath = path.join(HERE, '..', 'seed', 'masters.json');
  if (!fs.existsSync(seedPath)) return;
  const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
  db.exec('BEGIN');
  try {
    const colCache = {};
    const tableCols = t => colCache[t] ??= new Set(db.prepare(`pragma table_info(${t})`).all().map(c=>c.name));
    const ins = (table, row) => {
      const cols = Object.keys(row).filter(c=>tableCols(table).has(c.toLowerCase()));
      if (!cols.length) return;
      db.prepare(`insert into ${table} (${cols.join(',')}) values (${cols.map(()=>'?').join(',')})`).run(...cols.map(c=>row[c]));
    };
    // config tables first
    for (const [t, rows] of Object.entries(seed)) {
      if (!rows.length) continue;
      for (const r of rows) {
        try { ins(t.toLowerCase(), r); } catch(e){ /* skip cols not in schema */ }
      }
    }
    // ensure admin login works offline: bcrypt hash for admin123
    const u = db.prepare('select user_id,password_hash from sec_user where username=?').get('admin');
    if (u && !String(u.password_hash || '').startsWith('$2')) {
      db.prepare('update sec_user set password_hash=? where user_id=?').run(bcrypt.hashSync('admin123', 10), u.user_id);
    }
    db.exec('COMMIT');
  } catch(e) { db.exec('ROLLBACK'); throw e; }
}
