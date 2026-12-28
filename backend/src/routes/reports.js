import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';
import { q, one } from '../db.js';
import { friendlyError } from '../logger.js';

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_EXPORT_ROWS = 50000;
const MAX_SCREEN_ROWS = 1000;

const dCond = (col) =>
  `(:f is null or ${col}>=to_date(:f,'YYYY-MM-DD')) and (:t is null or ${col}<to_date(:t,'YYYY-MM-DD')+1)`;

function mkBinds(p, extra = {}) {
  const b = { f: p.from || null, t: p.to || null, br: null, wh: null, med: null };
  if (p.branch) b.br = parseInt(p.branch, 10);
  if (p.warehouse) b.wh = parseInt(p.warehouse, 10);
  if (p.med) b.med = parseInt(p.med, 10);
  Object.assign(b, extra);
  return b;
}

// each report: { title, group, hasDates, hasBranch, sql(p) -> {sql,binds} }
const R = {
  /* ---------------- SALES ---------------- */
  'daily-sales': {
    title: 'Daily Sales Report', group: 'Sales', hasDates: true, hasBranch: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select h.inv_no, to_char(h.sale_date,'YYYY-MM-DD') sale_date,
        coalesce(c.customer_name, h.cust_name, 'Walk-in') customer_name,
        br.branch_name, h.net_amount, h.paid_amount, h.due_amount, h.status
      from sal_header h
      left join par_customer c on c.customer_id=h.customer_id
      left join org_branch br on br.branch_id=h.branch_id
      where h.status='CONFIRMED' and ${dCond('h.sale_date')}
        and (:br is null or h.branch_id=:br)
      order by h.sale_date desc, h.sal_id desc` }),
  },
  'monthly-sales': {
    title: 'Monthly Sales Report', group: 'Sales', hasDates: true, hasBranch: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select to_char(trunc(h.sale_date,'MM'),'YYYY-MM') month, count(*) invoices,
        sum(h.net_amount) total, sum(h.paid_amount) paid, sum(h.due_amount) due
      from sal_header h
      where h.status='CONFIRMED' and ${dCond('h.sale_date')}
        and (:br is null or h.branch_id=:br)
      group by trunc(h.sale_date,'MM') order by 1 desc` }),
  },
  'sales-details': {
    title: 'Sales Details Report', group: 'Sales', hasDates: true, hasBranch: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select h.inv_no, to_char(h.sale_date,'YYYY-MM-DD HH24:MI') sale_date,
        coalesce(c.customer_name, h.cust_name, 'Walk-in') customer_name,
        m.med_name, m.med_code, d.batch_no, d.qty, d.rate, d.amount, h.status
      from sal_detail d
      join sal_header h on h.sal_id=d.sal_id
      left join par_customer c on c.customer_id=h.customer_id
      join med_mst m on m.med_id=d.med_id
      where h.status='CONFIRMED' and ${dCond('h.sale_date')}
        and (:br is null or h.branch_id=:br)
      order by h.sale_date desc, h.inv_no, d.sal_dtl_id` }),
  },
  'sales-by-medicine': {
    title: 'Medicine-wise Sales Report', group: 'Sales', hasDates: true, hasBranch: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select m.med_name, m.med_code, sum(d.qty) qty, sum(d.amount) total
      from sal_detail d join sal_header h on h.sal_id=d.sal_id join med_mst m on m.med_id=d.med_id
      where h.status='CONFIRMED' and ${dCond('h.sale_date')}
        and (:br is null or h.branch_id=:br)
      group by m.med_name, m.med_code order by total desc` }),
  },
  'sales-by-cashier': {
    title: 'Cashier-wise Sales Report', group: 'Sales', hasDates: true, hasBranch: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select nvl(u.full_name,'-') cashier, count(*) invoices, sum(h.net_amount) total,
        sum(h.paid_amount) paid, sum(h.due_amount) due
      from sal_header h left join sec_user u on u.user_id=h.cashier_id
      where h.status='CONFIRMED' and ${dCond('h.sale_date')}
        and (:br is null or h.branch_id=:br)
      group by u.full_name order by total desc` }),
  },
  'branch-wise-sales': {
    title: 'Branch-wise Sales Report', group: 'Sales', hasDates: true, hasBranch: false,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select nvl(br.branch_name,'-') branch, count(*) invoices, sum(h.net_amount) total,
        sum(h.paid_amount) paid, sum(h.due_amount) due
      from sal_header h left join org_branch br on br.branch_id=h.branch_id
      where h.status='CONFIRMED' and ${dCond('h.sale_date')}
      group by br.branch_name order by total desc` }),
  },
  'sales-returns': {
    title: 'Sales Return Report', group: 'Sales', hasDates: true, hasBranch: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select r.sret_no, h.inv_no, to_char(r.return_date,'YYYY-MM-DD') return_date,
        coalesce(c.customer_name, h.cust_name, 'Walk-in') customer_name,
        br.branch_name, r.total_amount, r.cash_amount refund_amount, r.status
      from sal_return_h r
      join sal_header h on h.sal_id=r.sal_id
      left join par_customer c on c.customer_id=r.customer_id
      left join org_branch br on br.branch_id=r.branch_id
      where ${dCond('r.return_date')} and (:br is null or r.branch_id=:br)
      order by r.return_date desc` }),
  },
  'profit': {
    title: 'Profit Report', group: 'Sales', hasDates: true, hasBranch: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select h.inv_no, to_char(h.sale_date,'YYYY-MM-DD') sale_date,
        coalesce(c.customer_name, h.cust_name, 'Walk-in') customer_name,
        h.net_amount sales,
        (select nvl(sum(d.qty*nvl(b.purchase_rate,0)),0) from sal_detail d
          join inv_batch b on b.batch_id=d.batch_id where d.sal_id=h.sal_id) cogs,
        h.net_amount-(select nvl(sum(d.qty*nvl(b.purchase_rate,0)),0) from sal_detail d
          join inv_batch b on b.batch_id=d.batch_id where d.sal_id=h.sal_id) profit
      from sal_header h left join par_customer c on c.customer_id=h.customer_id
      where h.status='CONFIRMED' and ${dCond('h.sale_date')}
        and (:br is null or h.branch_id=:br)
      order by h.sale_date desc, h.sal_id desc` }),
  },

  /* ---------------- PURCHASES ---------------- */
  'purchases': {
    title: 'Purchase Report', group: 'Purchases', hasDates: true, hasBranch: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select h.pur_no, to_char(h.pur_date,'YYYY-MM-DD') pur_date, s.supplier_name,
        br.branch_name, h.total_amount, h.discount_amt, h.net_amount, h.paid_amount, h.due_amount, h.status
      from pur_header h
      join par_supplier s on s.supplier_id=h.supplier_id
      left join org_branch br on br.branch_id=h.branch_id
      where h.status='CONFIRMED' and ${dCond('h.pur_date')}
        and (:br is null or h.branch_id=:br)
      order by h.pur_date desc, h.pur_id desc` }),
  },
  'purchase-details': {
    title: 'Purchase Details Report', group: 'Purchases', hasDates: true, hasBranch: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select h.pur_no, to_char(h.pur_date,'YYYY-MM-DD') pur_date, s.supplier_name,
        m.med_name, m.med_code, d.batch_no, to_char(d.expiry_date,'YYYY-MM-DD') expiry_date,
        d.qty, d.purchase_rate, d.discount, d.tax, d.amount
      from pur_detail d
      join pur_header h on h.pur_id=d.pur_id
      join par_supplier s on s.supplier_id=h.supplier_id
      join med_mst m on m.med_id=d.med_id
      where h.status='CONFIRMED' and ${dCond('h.pur_date')}
        and (:br is null or h.branch_id=:br)
      order by h.pur_date desc, h.pur_no, d.pur_dtl_id` }),
  },
  'purchase-returns': {
    title: 'Purchase Return Report', group: 'Purchases', hasDates: true, hasBranch: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select r.pret_no, h.pur_no, to_char(r.return_date,'YYYY-MM-DD') return_date,
        s.supplier_name, br.branch_name, r.total_amount, r.status
      from pur_return_h r
      join pur_header h on h.pur_id=r.pur_id
      join par_supplier s on s.supplier_id=r.supplier_id
      left join org_branch br on br.branch_id=r.branch_id
      where ${dCond('r.return_date')} and (:br is null or h.branch_id=:br)
      order by r.return_date desc` }),
  },

  /* ---------------- INVENTORY ---------------- */
  'stock-report': {
    title: 'Stock Report (Batch-wise)', group: 'Inventory', 
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select w.warehouse_name, m.med_name, m.med_code, m.strength,
        b.batch_no, to_char(b.expiry_date,'YYYY-MM-DD') expiry_date,
        b.purchase_rate, b.sale_price, s.qty_on_hand,
        s.qty_on_hand*b.purchase_rate stock_value
      from inv_stock s
      join inv_batch b on b.batch_id=s.batch_id
      join med_mst m on m.med_id=b.med_id
      join org_warehouse w on w.warehouse_id=s.warehouse_id
      where s.qty_on_hand<>0
      order by w.warehouse_name, m.med_name, b.expiry_date` }),
  },
  'stock-valuation': {
    title: 'Stock Valuation Report', group: 'Inventory', 
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select warehouse_name, medicines, batches, qty, value, sale_value from (
        select w.warehouse_name, count(distinct b.med_id) medicines, count(distinct b.batch_id) batches,
          sum(s.qty_on_hand) qty, sum(s.qty_on_hand*b.purchase_rate) value,
          sum(s.qty_on_hand*b.sale_price) sale_value
        from inv_stock s join inv_batch b on b.batch_id=s.batch_id
        join org_warehouse w on w.warehouse_id=s.warehouse_id
        group by w.warehouse_name
        union all
        select 'TOTAL', count(distinct b.med_id), count(distinct b.batch_id),
          sum(s.qty_on_hand), sum(s.qty_on_hand*b.purchase_rate), sum(s.qty_on_hand*b.sale_price)
        from inv_stock s join inv_batch b on b.batch_id=s.batch_id
      ) order by case when warehouse_name='TOTAL' then 1 else 0 end, warehouse_name` }),
  },
  'low-stock': {
    title: 'Low Stock Report', group: 'Inventory', 
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select m.med_name, m.med_code, m.strength, m.reorder_level,
        sum(s.qty_on_hand) stock, m.reorder_level-sum(s.qty_on_hand) shortage
      from med_mst m
      join inv_batch b on b.med_id=m.med_id
      join inv_stock s on s.batch_id=b.batch_id
      where m.status='A' and m.reorder_level>0
      group by m.med_name, m.med_code, m.strength, m.reorder_level
      having sum(s.qty_on_hand)<=m.reorder_level
      order by stock` }),
  },
  'expiry': {
    title: 'Expiry Report', group: 'Inventory', 
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select w.warehouse_name, m.med_name, m.med_code,
        b.batch_no, to_char(b.expiry_date,'YYYY-MM-DD') expiry_date,
        sum(s.qty_on_hand) qty,
        case when b.expiry_date<trunc(systimestamp) then 'EXPIRED'
             when b.expiry_date<=trunc(systimestamp)+nvl((select near_expiry_days from org_company where rownum=1),90) then 'NEAR EXPIRY'
             else 'OK' end status
      from inv_batch b
      join med_mst m on m.med_id=b.med_id
      join inv_stock s on s.batch_id=b.batch_id
      join org_warehouse w on w.warehouse_id=s.warehouse_id
      where s.qty_on_hand>0
      group by w.warehouse_name, m.med_name, m.med_code, b.batch_no, b.expiry_date
      order by b.expiry_date` }),
  },
  'batch-report': {
    title: 'Batch Report', group: 'Inventory', 
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select m.med_name, m.med_code, b.batch_no, to_char(b.mfg_date,'YYYY-MM-DD') mfg_date,
        to_char(b.expiry_date,'YYYY-MM-DD') expiry_date, b.purchase_rate, b.sale_price,
        b.received_qty, nvl((select sum(s.qty_on_hand) from inv_stock s where s.batch_id=b.batch_id),0) qty_on_hand,
        b.status batch_status
      from inv_batch b join med_mst m on m.med_id=b.med_id
      where b.status='A'
      order by m.med_name, b.expiry_date` }),
  },
  'inventory-ledger': {
    title: 'Inventory Ledger', group: 'Inventory', hasDates: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select to_char(l.trans_date,'YYYY-MM-DD HH24:MI') trans_date, l.trans_type, l.ref_type, l.ref_no,
        m.med_name, m.med_code, b.batch_no, w.warehouse_name,
        l.qty, l.rate, l.balance_qty, l.narration
      from inv_ledger l
      join med_mst m on m.med_id=l.med_id
      join inv_batch b on b.batch_id=l.batch_id
      join org_warehouse w on w.warehouse_id=l.warehouse_id
      where ${dCond('l.trans_date')}
      order by l.ledger_id` }),
  },

  /* ---------------- PARTIES & PAYMENTS ---------------- */
  'customer-dues': {
    title: 'Customer Due Report', group: 'Parties', hasDates: true, hasBranch: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select c.customer_name, c.phone, h.inv_no, to_char(h.sale_date,'YYYY-MM-DD') sale_date,
        br.branch_name, h.net_amount, h.paid_amount, h.due_amount
      from sal_header h
      join par_customer c on c.customer_id=h.customer_id
      left join org_branch br on br.branch_id=h.branch_id
      where h.status='CONFIRMED' and h.due_amount>0 and ${dCond('h.sale_date')}
        and (:br is null or h.branch_id=:br)
      order by h.due_amount desc` }),
  },
  'supplier-dues': {
    title: 'Supplier Payable Report', group: 'Parties', hasDates: true, hasBranch: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select s.supplier_name, s.phone, h.pur_no, to_char(h.pur_date,'YYYY-MM-DD') pur_date,
        br.branch_name, h.net_amount, h.paid_amount, h.due_amount
      from pur_header h
      join par_supplier s on s.supplier_id=h.supplier_id
      left join org_branch br on br.branch_id=h.branch_id
      where h.status='CONFIRMED' and h.due_amount>0 and ${dCond('h.pur_date')}
        and (:br is null or h.branch_id=:br)
      order by h.due_amount desc` }),
  },
  'payments': {
    title: 'Payment Report', group: 'Parties', hasDates: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select to_char(p.pay_date,'YYYY-MM-DD') pay_date,
        case p.party_type when 'C' then 'Customer' else 'Supplier' end party_type,
        nvl(c.customer_name, s.supplier_name) party_name,
        p.amount, p.payment_method, p.reference_no, p.ref_type, p.is_refund
      from par_payment p
      left join par_customer c on p.party_type='C' and c.customer_id=p.party_id
      left join par_supplier s on p.party_type='S' and s.supplier_id=p.party_id
      where ${dCond('p.pay_date')}
      order by p.pay_date desc, p.payment_id desc` }),
  },
  'expenses': {
    title: 'Expense Report', group: 'Parties', hasDates: true, hasBranch: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select to_char(e.exp_date,'YYYY-MM-DD') exp_date, c.cat_name, br.branch_name,
        e.amount, e.payment_method, e.description
      from fin_expense e
      left join fin_expense_category c on c.exp_cat_id=e.exp_cat_id
      left join org_branch br on br.branch_id=e.branch_id
      where ${dCond('e.exp_date')} and (:br is null or e.branch_id=:br)
      order by e.exp_date desc` }),
  },

  /* ---------------- ACCOUNTING ---------------- */
  'cash-book': {
    title: 'Cash Book', group: 'Accounting', hasDates: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select to_char(h.je_date,'YYYY-MM-DD') je_date, h.je_no, a.account_name,
        l.dr_amount, l.cr_amount, l.narration
      from fin_journal_d l
      join fin_journal_h h on h.je_id=l.je_id and h.status='POSTED'
      join fin_account a on a.account_id=l.account_id
      where (a.sub_type in ('CASH','BANK') or a.account_name like '%Cash%' or a.account_name like '%Bank%')
        and ${dCond('h.je_date')}
      order by h.je_date, h.je_id, l.je_dtl_id` }),
  },
  'bank-book': {
    title: 'Bank Book', group: 'Accounting', hasDates: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select to_char(h.je_date,'YYYY-MM-DD') je_date, h.je_no, a.account_name,
        l.dr_amount, l.cr_amount, l.narration
      from fin_journal_d l
      join fin_journal_h h on h.je_id=l.je_id and h.status='POSTED'
      join fin_account a on a.account_id=l.account_id
      where (a.sub_type='BANK' or a.account_name like '%Bank%')
        and ${dCond('h.je_date')}
      order by h.je_date, h.je_id, l.je_dtl_id` }),
  },
  'trial-balance': {
    title: 'Trial Balance', group: 'Accounting', hasDates: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select a.account_code, a.account_name, a.account_type,
        nvl(sum(l.dr_amount),0) dr, nvl(sum(l.cr_amount),0) cr,
        nvl(sum(l.dr_amount-l.cr_amount),0) balance
      from fin_account a
      left join (select d.* from fin_journal_d d
        join fin_journal_h h on h.je_id=d.je_id and h.status='POSTED'
        where ${dCond('h.je_date')}) l on l.account_id=a.account_id
      group by a.account_code, a.account_name, a.account_type, a.account_id
      order by a.account_code` }),
  },
  'profit-loss': {
    title: 'Profit & Loss Statement', group: 'Accounting', hasDates: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select a.account_type, a.account_code, a.account_name,
        nvl(sum(l.dr_amount),0) dr, nvl(sum(l.cr_amount),0) cr,
        nvl(sum(l.cr_amount)-sum(l.dr_amount),0) net
      from fin_account a
      left join (select d.* from fin_journal_d d
        join fin_journal_h h on h.je_id=d.je_id and h.status='POSTED' and h.ref_type<>'FY_CLOSE'
        join fin_account a2 on a2.account_id=d.account_id
        where a2.account_type in ('INCOME','EXPENSE') and ${dCond('h.je_date')}) l on l.account_id=a.account_id
      where a.account_type in ('INCOME','EXPENSE')
      group by a.account_type, a.account_code, a.account_name, a.account_id
      order by a.account_type, a.account_code` }),
  },
  'balance-sheet': {
    title: 'Balance Sheet', group: 'Accounting', hasDates: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select a.account_type, a.account_code, a.account_name,
        nvl(sum(l.dr_amount),0) dr, nvl(sum(l.cr_amount),0) cr,
        nvl(sum(l.dr_amount-l.cr_amount),0) balance
      from fin_account a
      left join (select d.* from fin_journal_d d
        join fin_journal_h h on h.je_id=d.je_id and h.status='POSTED'
        where ${dCond('h.je_date')}) l on l.account_id=a.account_id
      where a.account_type in ('ASSET','LIABILITY','EQUITY')
      group by a.account_type, a.account_code, a.account_name, a.account_id
      order by a.account_type, a.account_code` }),
  },
  'cash-flow': {
    title: 'Cash Flow Statement', group: 'Accounting', hasDates: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      with cl as (
        select case when oh.ref_type is not null then oh.ref_type else h.ref_type end eff_type,
               l.dr_amount - l.cr_amount net
          from fin_journal_d l
          join fin_journal_h h on h.je_id=l.je_id and h.status='POSTED'
          join fin_account a on a.account_id=l.account_id
          left join fin_journal_h oh on h.ref_type='REVERSAL' and oh.je_id=h.ref_id
         where a.sub_type in ('CASH','BANK','CARD','MOBILE')
           and ${dCond('h.je_date')})
      select case when eff_type in ('CAPITAL','DRAWING') then 'Financing'
                  when eff_type='OPENING' then 'Other'
                  when eff_type in ('SALE','SALE_RETURN','PURCHASE','PURCHASE_RETURN','PARTY_PAYMENT','EXPENSE','SALARY_PAY','ADJ','TRF','MANUAL','REVERSAL') then 'Operating'
                  else 'Other' end section,
             eff_type type, nvl(sum(net),0) amount
        from cl group by eff_type order by section, eff_type` }),
  },
  'salary-register': {
    title: 'Salary Register', group: 'Accounting', hasDates: true,
    sql: (p) => ({ binds: mkBinds(p), sql: `
      select s.salary_month, e.emp_code, e.emp_name, e.designation,
        s.gross_amount, s.deduction, s.net_amount, s.pay_date, s.payment_method, s.status
      from hr_salary s join hr_employee e on e.emp_id=s.emp_id
      where ${dCond("to_date(s.salary_month||'-01','YYYY-MM-DD')")}
      order by s.salary_month desc, e.emp_name` }),
  },
};

// legacy ids kept working (old frontend / bookmarks)
const ALIASES = {
  'batch-stock': 'stock-report', 'low-stock-report': 'low-stock', 'expiry-report': 'expiry',
  'sales-return-report': 'sales-returns', 'purchase-return-report': 'purchase-returns',
  'purchase-report': 'purchases', 'expense-report': 'expenses', 'payment-report': 'payments',
  'medicine-wise-sales': 'sales-by-medicine', 'cashier-wise-sales': 'sales-by-cashier',
  'supplier-payable': 'supplier-dues', 'stock-valuation-report': 'stock-valuation',
};

const GROUP_ORDER = ['Sales', 'Purchases', 'Inventory', 'Parties', 'Accounting'];

/* ------------------------------------------------------------------ */
/* column classification                                               */
/* ------------------------------------------------------------------ */
function colType(key) {
  if (/qty|_qty$|quantity/i.test(key) && !/value/i.test(key)) return 'num';
  if (/(amount|_amt|total|value|price|rate|balance|^dr$|^cr$|^net$|paid|due|cogs|profit|sales|subtotal|discount|tax|refund|change|shortage)/i.test(key)) return 'money';
  if (/(^|_)date$|_at$|trans_date|sale_date|pur_date|exp_date|pay_date|return_date|je_date|expiry_date|mfg_date/i.test(key)) return 'date';
  return 'text';
}
const isMoneyKey = (k) => colType(k) === 'money';
const isNumKey = (k) => colType(k) === 'num' || colType(k) === 'money';

/* ------------------------------------------------------------------ */
/* value formatting                                                    */
/* ------------------------------------------------------------------ */
const pad = (n) => String(n).padStart(2, '0');
function fmtDate(v) {
  if (v == null || v === '') return '';
  const d = v instanceof Date ? v : new Date(v);
  if (isNaN(d.getTime())) return String(v);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function fmtNum(v) {
  const n = Number(v);
  return isNaN(n) ? String(v) : n.toLocaleString('en-US', { maximumFractionDigits: 4 });
}
function fmtMoney(v, sym) {
  const n = Number(v);
  if (isNaN(n)) return String(v ?? '');
  return `${sym} ${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
function fmtCell(v, type, sym) {
  if (v == null) return '';
  if (type === 'money') return fmtMoney(v, sym);
  if (type === 'num') return fmtNum(v);
  if (type === 'date') return fmtDate(v);
  return String(v);
}
const humanize = (k) => k.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

/* ------------------------------------------------------------------ */
/* report execution                                                    */
/* ------------------------------------------------------------------ */
function resolve(name) {
  const def = R[name] ? { id: name, ...R[name] } : R[ALIASES[name]] ? { id: ALIASES[name], ...R[ALIASES[name]] } : null;
  return def;
}

function validateParams(p) {
  for (const k of ['from', 'to'])
    if (p[k] && !DATE_RE.test(p[k])) return `Invalid ${k} date (expected YYYY-MM-DD)`;
  for (const k of ['branch', 'warehouse', 'med'])
    if (p[k] && !/^\d+$/.test(String(p[k]))) return `Invalid ${k} filter`;
  return null;
}

async function runReport(name, p, limit) {
  const def = resolve(name);
  if (!def) return { error: 'Unknown report', status: 404 };
  const bad = validateParams(p);
  if (bad) return { error: bad, status: 400 };
  const { sql, binds } = def.sql(p);
  const used = new Set([...sql.matchAll(/:([a-zA-Z_]\w*)/g)].map(m => m[1]));
  const bound = Object.fromEntries(Object.entries(binds).filter(([k]) => used.has(k)));
  const wrapped = `select * from (${sql}) fetch first ${limit} rows only`;
  const rows = await q(wrapped, bound);
  return { def, rows, truncated: rows.length >= limit };
}

async function getCompany() {
  try {
    return await one(`select company_name, legal_name, address, phone, email, currency_symbol, currency_code, footer_message
      from org_company where status='A' and rownum=1`) || {};
  } catch { return {}; }
}

const filterDesc = (p) => {
  const parts = [];
  if (p.from) parts.push(`From: ${p.from}`);
  if (p.to) parts.push(`To: ${p.to}`);
  return parts.join('   ·   ');
};

/* ------------------------------------------------------------------ */
/* CSV export                                                          */
/* ------------------------------------------------------------------ */
async function sendCsv(res, name, p) {
  const r = await runReport(name, p, MAX_EXPORT_ROWS);
  if (r.error) return res.status(r.status).json({ error: r.error });
  const { rows, def } = r;
  if (!rows.length) return res.type('text/csv').send('');
  const cols = Object.keys(rows[0]);
  const sym = (await getCompany()).currency_symbol || '';
  const esc = (v, k) => {
    const t = colType(k);
    const s = t === 'money' ? fmtMoney(v, sym) : t === 'date' ? fmtDate(v) : v == null ? '' : String(v);
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [cols.map(humanize).join(','), ...rows.map(row => cols.map(c => esc(row[c], c)).join(','))].join('\r\n');
  res.setHeader('Content-Disposition', `attachment; filename="${def.id}.csv"`);
  res.type('text/csv').send('﻿' + csv);
}

/* ------------------------------------------------------------------ */
/* Excel export                                                        */
/* ------------------------------------------------------------------ */
const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
function safeText(v) {
  const s = String(v);
  // formula-injection guard: neutralize leading = + - @ characters
  return /^[=+\-@]/.test(s) ? `'${s}` : s;
}
async function sendXlsx(res, name, p) {
  const r = await runReport(name, p, MAX_EXPORT_ROWS);
  if (r.error) return res.status(r.status).json({ error: r.error });
  const { rows, def } = r;
  const comp = await getCompany();
  const sym = comp.currency_symbol || '';
  const wb = new ExcelJS.Workbook();
  wb.creator = 'A Pharma ERP — Kignature LLC';
  const ws = wb.addWorksheet(def.title.slice(0, 31).replace(/[\\/?*\[\]:]/g, ' '));

  // header block
  ws.mergeCells(1, 1, 1, Math.max(Object.keys(rows[0] || { a: 1 }).length, 2));
  const t = ws.getCell(1, 1);
  t.value = comp.company_name || 'A Pharma ERP';
  t.font = { bold: true, size: 14, color: { argb: 'FF0F1E4D' } };
  ws.getCell(2, 1).value = def.title;
  ws.getCell(2, 1).font = { bold: true, size: 11, color: { argb: 'FF0D9488' } };
  if (filterDesc(p)) { ws.getCell(3, 1).value = filterDesc(p); ws.getCell(3, 1).font = { size: 9, color: { argb: 'FF64748B' } }; }
  ws.getCell(4, 1).value = `Generated: ${new Date().toLocaleString('en-GB')}`;
  ws.getCell(4, 1).font = { size: 9, italic: true, color: { argb: 'FF64748B' } };

  const startRow = 6;
  const cols = rows.length ? Object.keys(rows[0]) : [];
  cols.forEach((c, i) => {
    const cell = ws.getCell(startRow, i + 1);
    cell.value = humanize(c);
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F1E4D' } };
    cell.alignment = { horizontal: 'center' };
    cell.border = { bottom: { style: 'thin' } };
  });
  ws.views = [{ state: 'frozen', ySplit: startRow }];

  const moneyCols = cols.filter(isMoneyKey);
  const totals = {};
  rows.forEach((row, ri) => {
    const xr = startRow + 1 + ri;
    cols.forEach((c, ci) => {
      const cell = ws.getCell(xr, ci + 1);
      const type = colType(c);
      const v = row[c];
      if (v == null) return;
      if (type === 'money') {
        const n = Number(v);
        if (!isNaN(n)) { cell.value = n; totals[c] = (totals[c] || 0) + n; }
        else cell.value = safeText(v);
        cell.numFmt = '#,##0.00';
        cell.alignment = { horizontal: 'right' };
      } else if (type === 'num') {
        const n = Number(v);
        if (!isNaN(n)) cell.value = n; else cell.value = safeText(v);
        cell.numFmt = '#,##0.###';
        cell.alignment = { horizontal: 'right' };
      } else if (type === 'date') {
        const d = new Date(v);
        if (!isNaN(d.getTime())) { cell.value = d; cell.numFmt = 'yyyy-mm-dd'; }
        else cell.value = safeText(fmtDate(v));
      } else {
        cell.value = safeText(v);
      }
    });
  });
  // totals row
  if (moneyCols.length && rows.length) {
    const xr = startRow + 1 + rows.length;
    cols.forEach((c, ci) => {
      const cell = ws.getCell(xr, ci + 1);
      if (moneyCols.includes(c)) {
        cell.value = totals[c] || 0;
        cell.numFmt = '#,##0.00';
        cell.font = { bold: true };
        cell.alignment = { horizontal: 'right' };
      } else if (ci === 0) {
        cell.value = 'TOTAL';
        cell.font = { bold: true };
      }
      cell.border = { top: { style: 'medium' } };
    });
  }
  // column widths
  cols.forEach((c, ci) => {
    let w = humanize(c).length + 2;
    rows.slice(0, 200).forEach(row => {
      const s = row[c] == null ? '' : String(row[c]);
      w = Math.max(w, Math.min(s.length + 2, 40));
    });
    ws.getColumn(ci + 1).width = Math.min(Math.max(w, 9), 42);
  });
  ws.getCell(startRow + 1 + rows.length + 2, 1).value = comp.footer_message || 'Powered by Kignature LLC · © 2026 Kignature LLC. All Rights Reserved.';
  ws.getCell(startRow + 1 + rows.length + 2, 1).font = { size: 8, italic: true, color: { argb: 'FF94A3B8' } };

  res.setHeader('Content-Disposition', `attachment; filename="${def.id}.xlsx"`);
  res.type(XLSX_MIME);
  await wb.xlsx.write(res);
  res.end();
}

/* ------------------------------------------------------------------ */
/* PDF export                                                          */
/* ------------------------------------------------------------------ */
async function sendPdf(res, name, p) {
  const r = await runReport(name, p, MAX_EXPORT_ROWS);
  if (r.error) return res.status(r.status).json({ error: r.error });
  const { rows, def } = r;
  const comp = await getCompany();
  const sym = comp.currency_symbol || '';
  const cols = rows.length ? Object.keys(rows[0]) : [];
  const types = cols.map(colType);
  const landscape = cols.length > 6 || def.landscape;

  const doc = new PDFDocument({
    size: 'A4', layout: landscape ? 'landscape' : 'portrait',
    margin: 36, bufferPages: true, info: { Title: def.title, Author: 'Kignature LLC' },
  });
  res.setHeader('Content-Disposition', `attachment; filename="${def.id}.pdf"`);
  res.type('application/pdf');
  doc.pipe(res);

  const pageW = doc.page.width - doc.page.margins.left - doc.page.margins.right;
  const moneyCols = cols.map((c, i) => types[i] === 'money' ? c : null).filter(Boolean);
  const totals = {};
  rows.forEach(row => moneyCols.forEach(c => { const n = Number(row[c]); if (!isNaN(n)) totals[c] = (totals[c] || 0) + n; }));

  // ---- header ----
  doc.font('Helvetica-Bold').fontSize(15).fillColor('#0f1e4d')
    .text(comp.company_name || 'A Pharma ERP', doc.page.margins.left, doc.page.margins.top);
  const compSub = [comp.legal_name, comp.address, [comp.phone, comp.email].filter(Boolean).join(' · ')]
    .filter(Boolean).join('  |  ');
  if (compSub) doc.font('Helvetica').fontSize(8).fillColor('#64748b').text(compSub, { width: pageW });
  doc.moveDown(0.4);
  doc.font('Helvetica-Bold').fontSize(11).fillColor('#0d9488').text(def.title.toUpperCase());
  const meta = [filterDesc(p), `Generated: ${new Date().toLocaleString('en-GB')}`, comp.currency_code ? `Currency: ${comp.currency_code}` : '']
    .filter(Boolean).join('    ');
  doc.font('Helvetica').fontSize(8).fillColor('#64748b').text(meta);
  doc.moveDown(0.6);

  if (!rows.length) {
    doc.font('Helvetica').fontSize(10).fillColor('#64748b').text('No records found for the selected filters.');
    finishPdf(doc, comp);
    return;
  }

  // ---- column widths ----
  const n = cols.length;
  const measure = (ci) => {
    let w = doc.font('Helvetica-Bold').fontSize(7.5).widthOfString(humanize(cols[ci]).toUpperCase()) + 8;
    rows.slice(0, 300).forEach(row => {
      w = Math.max(w, doc.font('Helvetica').fontSize(7.5).widthOfString(fmtCell(row[cols[ci]], types[ci], sym)) + 8);
    });
    if (moneyCols.includes(cols[ci])) w = Math.max(w, 62);
    return Math.min(w, pageW * 0.45);
  };
  let widths = cols.map((_, ci) => measure(ci));
  const totalW = widths.reduce((a, b) => a + b, 0);
  if (totalW > pageW) widths = widths.map(w => (w / totalW) * pageW);

  const drawRow = (values, y, opts = {}) => {
    let x = doc.page.margins.left;
    values.forEach((v, ci) => {
      const w = widths[ci];
      doc.rect(x, y, w, opts.h || 14).fillAndStroke(opts.bg || '#ffffff', opts.border || '#e2e8f0');
      doc.font(opts.bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(7.5).fillColor(opts.color || '#1e293b');
      const right = types[ci] === 'money' || types[ci] === 'num';
      const tx = right ? x + w - 4 : x + 4;
      doc.text(String(v), tx, y + 3.5, { width: w - 8, align: right ? 'right' : 'left', lineBreak: false, ellipsis: true });
      x += w;
    });
    return y + (opts.h || 14);
  };

  const headerVals = cols.map(c => humanize(c).toUpperCase());
  let y = doc.y;
  const drawHeader = () => {
    y = drawRow(headerVals, y, { bg: '#0f1e4d', color: '#ffffff', bold: true, h: 16 });
    doc.y = y;
  };
  drawHeader();

  rows.forEach(row => {
    if (doc.y > doc.page.height - doc.page.margins.bottom - 24) {
      doc.addPage();
      y = doc.page.margins.top + 10;
      drawHeader();
    }
    y = drawRow(cols.map((c, ci) => fmtCell(row[c], types[ci], sym)), doc.y, { h: 13 });
    doc.y = y;
  });

  // totals row
  if (moneyCols.length) {
    if (doc.y > doc.page.height - doc.page.margins.bottom - 24) { doc.addPage(); y = doc.page.margins.top + 10; }
    const vals = cols.map(c => moneyCols.includes(c) ? fmtMoney(totals[c] || 0, sym) : '');
    vals[0] = 'TOTAL';
    y = drawRow(vals, doc.y, { bold: true, bg: '#f0fdfa', h: 15 });
    doc.y = y;
  }

  doc.moveDown(0.8);
  doc.font('Helvetica').fontSize(7.5).fillColor('#94a3b8')
    .text(comp.footer_message || 'Powered by Kignature LLC · © 2026 Kignature LLC. All Rights Reserved.', { align: 'center', width: pageW });
  if (r.truncated) {
    doc.font('Helvetica-Oblique').fontSize(7).fillColor('#b45309')
      .text(`Note: export limited to ${MAX_EXPORT_ROWS.toLocaleString()} rows.`, { align: 'center', width: pageW });
  }
  finishPdf(doc, comp);
}

function finishPdf(doc, comp) {
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    const w = doc.page.width;
    doc.font('Helvetica').fontSize(7).fillColor('#94a3b8')
      .text(`A Pharma ERP — Powered by Kignature LLC  ·  Page ${i - range.start + 1} of ${range.count}`,
        doc.page.margins.left, doc.page.height - doc.page.margins.bottom + 14, { width: w - doc.page.margins.left - doc.page.margins.right, align: 'center' });
  }
  doc.end();
}

/* ------------------------------------------------------------------ */
/* routes                                                              */
/* ------------------------------------------------------------------ */
export function mountReports(app) {
  app.get('/api/reports', (req, res) => {
    const groups = GROUP_ORDER.map(g => ({
      group: g,
      reports: Object.entries(R)
        .filter(([, d]) => d.group === g)
        .map(([id, d]) => ({ id, label: d.title, hasDates: !!d.hasDates, hasBranch: !!d.hasBranch })),
    })).filter(g => g.reports.length);
    res.json({ groups });
  });

  // legacy CSV download — MUST be registered before /:name (Express :name matches dots)
  app.get('/api/reports/:name.csv', async (req, res) => {
    try { await sendCsv(res, req.params.name, req.query); }
    catch (e) { res.status(500).json({ error: friendlyError(e) }); }
  });

  // unified export: /api/reports/:name/export?format=pdf|xlsx|csv
  app.get('/api/reports/:name/export', async (req, res) => {
    try {
      const format = String(req.query.format || 'pdf').toLowerCase();
      if (format === 'pdf') return await sendPdf(res, req.params.name, req.query);
      if (format === 'xlsx') return await sendXlsx(res, req.params.name, req.query);
      if (format === 'csv') return await sendCsv(res, req.params.name, req.query);
      res.status(400).json({ error: 'Unsupported format. Use pdf, xlsx or csv.' });
    } catch (e) { res.status(500).json({ error: friendlyError(e) }); }
  });

  // screen data (paginated-ish, capped)
  app.get('/api/reports/:name', async (req, res) => {
    try {
      const r = await runReport(req.params.name, req.query, MAX_SCREEN_ROWS);
      if (r.error) return res.status(r.status).json({ error: r.error });
      res.json({ title: r.def.title, rows: r.rows, truncated: r.truncated });
    } catch (e) { res.status(500).json({ error: friendlyError(e) }); }
  });
}
