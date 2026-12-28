--------------------------------------------------------------------------------
-- A Pharma ERP - Core schema DDL (Oracle 19c, user APHARMA)
--------------------------------------------------------------------------------
set echo off feedback on define off verify off
define SCRIPT_DIR = &1
whenever sqlerror exit sql.sqlcode rollback

--------------------------------------------------------------------------------
-- ORG - Organization
--------------------------------------------------------------------------------
create table ORG_COMPANY (
    company_id        number(10)      generated always as identity primary key,
    company_name      varchar2(200)   not null,
    legal_name        varchar2(200),
    logo_blob         blob,
    logo_mime_type    varchar2(100),
    address           varchar2(500),
    phone             varchar2(50),
    email             varchar2(200),
    website           varchar2(200),
    tax_id            varchar2(100),
    currency_code     varchar2(10)    default 'BDT' not null,
    currency_symbol   varchar2(10)    default '৳'  not null,
    invoice_prefix    varchar2(20)    default 'INV-',
    purchase_prefix   varchar2(20)    default 'PUR-',
    return_prefix     varchar2(20)    default 'SR-',
    footer_message    varchar2(500),
    near_expiry_days  number(4)       default 90 not null,
    low_stock_default number(10,2)    default 10 not null,
    status            varchar2(1)     default 'A' not null check (status in ('A','I')),
    created_by        varchar2(100),
    created_date      timestamp       default systimestamp not null,
    updated_by        varchar2(100),
    updated_date      timestamp
);
comment on table ORG_COMPANY is 'Single-row company profile (logo, invoice config)';

create table ORG_BRANCH (
    branch_id      number(10)     generated always as identity primary key,
    branch_code    varchar2(20)   not null unique,
    branch_name    varchar2(200)  not null,
    address        varchar2(500),
    phone          varchar2(50),
    email          varchar2(200),
    is_head        varchar2(1)    default 'N' not null check (is_head in ('Y','N')),
    status         varchar2(1)    default 'A' not null check (status in ('A','I')),
    created_by     varchar2(100),
    created_date   timestamp      default systimestamp not null
);

create table ORG_WAREHOUSE (
    warehouse_id   number(10)     generated always as identity primary key,
    branch_id      number(10)     not null references ORG_BRANCH(branch_id),
    warehouse_code varchar2(20)   not null unique,
    warehouse_name varchar2(200)  not null,
    is_default     varchar2(1)    default 'N' not null check (is_default in ('Y','N')),
    status         varchar2(1)    default 'A' not null check (status in ('A','I')),
    created_by     varchar2(100),
    created_date   timestamp      default systimestamp not null
);

create table ORG_DOC_SEQUENCE (
    doc_type       varchar2(30)   not null,
    period         varchar2(10)   not null,
    last_value     number(12)     default 0 not null,
    constraint pk_org_doc_seq primary key (doc_type, period)
);
comment on table ORG_DOC_SEQUENCE is 'Invoice/document number counters per period (FY)';

--------------------------------------------------------------------------------
-- MED - Medicine master
--------------------------------------------------------------------------------
create table MED_CATEGORY (
    category_id    number(10)     generated always as identity primary key,
    category_name  varchar2(200)  not null unique,
    description    varchar2(500),
    status         varchar2(1)    default 'A' not null check (status in ('A','I')),
    created_by     varchar2(100),
    created_date   timestamp      default systimestamp not null
);

create table MED_MANUFACTURER (
    manufacturer_id number(10)    generated always as identity primary key,
    manufacturer_name varchar2(200) not null unique,
    contact_person  varchar2(200),
    phone           varchar2(50),
    email           varchar2(200),
    address         varchar2(500),
    status          varchar2(1)   default 'A' not null check (status in ('A','I')),
    created_by      varchar2(100),
    created_date    timestamp     default systimestamp not null
);

create table MED_UNIT (
    unit_id      number(10)     generated always as identity primary key,
    unit_name    varchar2(50)   not null unique,
    description  varchar2(200)
);

create table MED_DOSAGE_FORM (
    dosage_form_id number(10)    generated always as identity primary key,
    dosage_form    varchar2(100) not null unique,
    description    varchar2(300)
);

create table MED_MST (
    med_id          number(10)     generated always as identity primary key,
    med_code        varchar2(50)   not null unique,
    barcode         varchar2(100)  unique,
    med_name        varchar2(300)  not null,
    generic_name    varchar2(300),
    manufacturer_id number(10)     references MED_MANUFACTURER(manufacturer_id),
    category_id     number(10)     references MED_CATEGORY(category_id),
    strength        varchar2(100),
    dosage_form_id  number(10)     references MED_DOSAGE_FORM(dosage_form_id),
    unit_id         number(10)     references MED_UNIT(unit_id),
    purchase_price  number(15,4)   default 0 not null,
    sale_price      number(15,4)   default 0 not null,
    reorder_level   number(12,3)   default 0 not null,
    image_blob      blob,
    image_mime_type varchar2(100),
    description     varchar2(1000),
    status          varchar2(1)    default 'A' not null check (status in ('A','I')),
    created_by      varchar2(100),
    created_date    timestamp      default systimestamp not null,
    updated_by      varchar2(100),
    updated_date    timestamp
);
comment on table MED_MST is 'Medicine master. sale_price is base price before invoice discount.';
create index idx_med_mst_name    on MED_MST (upper(med_name));
create index idx_med_mst_cat     on MED_MST (category_id);
create index idx_med_mst_status  on MED_MST (status);

--------------------------------------------------------------------------------
-- PAR - Parties (suppliers & customers)
--------------------------------------------------------------------------------
create table PAR_SUPPLIER (
    supplier_id     number(10)    generated always as identity primary key,
    supplier_code   varchar2(30)  not null unique,
    supplier_name   varchar2(300) not null,
    contact_person  varchar2(200),
    phone           varchar2(50),
    phone2          varchar2(50),
    email           varchar2(200),
    address         varchar2(500),
    opening_balance number(15,2)  default 0 not null,
    opening_date    date,
    opening_type    varchar2(1)   default 'P' check (opening_type in ('P','R')), -- P=payable R=receivable(adjust)
    status          varchar2(1)   default 'A' not null check (status in ('A','I')),
    created_by      varchar2(100),
    created_date    timestamp     default systimestamp not null,
    updated_by      varchar2(100),
    updated_date    timestamp
);

create table PAR_CUSTOMER (
    customer_id     number(10)    generated always as identity primary key,
    customer_code   varchar2(30)  not null unique,
    customer_name   varchar2(300) not null,
    phone           varchar2(50),
    phone2          varchar2(50),
    email           varchar2(200),
    address         varchar2(500),
    opening_balance number(15,2)  default 0 not null,
    opening_date    date,
    status          varchar2(1)   default 'A' not null check (status in ('A','I')),
    created_by      varchar2(100),
    created_date    timestamp     default systimestamp not null,
    updated_by      varchar2(100),
    updated_date    timestamp
);
create index idx_cust_phone on PAR_CUSTOMER(phone);
create index idx_cust_name  on PAR_CUSTOMER(upper(customer_name));

create table PAR_PAYMENT (
    payment_id    number(10)     generated always as identity primary key,
    party_type    varchar2(1)    not null check (party_type in ('C','S')), -- C customer receipt, S supplier payment
    party_id      number(10)     not null,
    pay_date      timestamp      default systimestamp not null,
    amount        number(15,2)   not null check (amount > 0),
    payment_method varchar2(30)  not null,           -- CASH/BANK/CARD/MOBILE/OTHER
    account_id    number(10),                        -- FK added after FIN_ACCOUNT
    reference_no  varchar2(100),
    ref_type      varchar2(20),                      -- INVOICE/PURCHASE/RETURN/OPENING/ADVANCE/OTHER
    ref_id        number(10),
    is_refund     varchar2(1)   default 'N' not null check (is_refund in ('Y','N')), -- Y = cash returned to party
    narration     varchar2(500),
    created_by    varchar2(100),
    created_date  timestamp      default systimestamp not null
);
create index idx_parpay_party on PAR_PAYMENT(party_type, party_id);
create index idx_parpay_date  on PAR_PAYMENT(pay_date);

--------------------------------------------------------------------------------
-- PUR - Purchase
--------------------------------------------------------------------------------
create table PUR_HEADER (
    pur_id         number(10)     generated always as identity primary key,
    pur_no         varchar2(40)   not null unique,
    supplier_id    number(10)     not null references PAR_SUPPLIER(supplier_id),
    branch_id      number(10)     not null references ORG_BRANCH(branch_id),
    warehouse_id   number(10)     not null references ORG_WAREHOUSE(warehouse_id),
    pur_date       timestamp      default systimestamp not null,
    status         varchar2(10)   default 'DRAFT' not null
                   check (status in ('DRAFT','CONFIRMED','CANCELLED')),
    total_amount   number(15,2)   default 0 not null,
    discount_type  varchar2(10)   default 'NONE' check (discount_type in ('NONE','PERCENT','FIXED')),
    discount_value number(15,2)   default 0 not null,
    discount_amt   number(15,2)   default 0 not null,
    net_amount     number(15,2)   default 0 not null,
    paid_amount    number(15,2)   default 0 not null,
    due_amount     number(15,2)   default 0 not null,
    notes          varchar2(1000),
    grn_no         varchar2(40),
    created_by     varchar2(100),
    created_date   timestamp      default systimestamp not null,
    confirmed_by   varchar2(100),
    confirmed_date timestamp,
    cancelled_by   varchar2(100),
    cancelled_date timestamp
);
create index idx_pur_date     on PUR_HEADER(pur_date);
create index idx_pur_supplier on PUR_HEADER(supplier_id);
create index idx_pur_status   on PUR_HEADER(status);

create table PUR_DETAIL (
    pur_dtl_id     number(10)     generated always as identity primary key,
    pur_id         number(10)     not null references PUR_HEADER(pur_id) on delete cascade,
    med_id         number(10)     not null references MED_MST(med_id),
    batch_no       varchar2(100)  not null,
    expiry_date    date           not null,
    qty            number(12,3)   not null check (qty > 0),
    purchase_rate  number(15,4)   not null check (purchase_rate >= 0),
    discount       number(15,4)   default 0 check (discount >= 0),
    tax            number(15,4)   default 0 check (tax >= 0),
    amount         number(15,2)   not null,
    mfg_date       date
);
create index idx_purdtl_pur on PUR_DETAIL(pur_id);

create table PUR_RETURN_H (
    pret_id        number(10)     generated always as identity primary key,
    pret_no        varchar2(40)   not null unique,
    pur_id         number(10)     not null references PUR_HEADER(pur_id),
    supplier_id    number(10)     not null references PAR_SUPPLIER(supplier_id),
    branch_id      number(10)     not null references ORG_BRANCH(branch_id),
    warehouse_id   number(10)     not null references ORG_WAREHOUSE(warehouse_id),
    return_date    timestamp      default systimestamp not null,
    total_amount   number(15,2)   not null,
    cash_amount    number(15,2)   default 0 not null,  -- portion refunded back in cash/bank
    status         varchar2(10)   default 'CONFIRMED' check (status in ('CONFIRMED','CANCELLED')),
    reason         varchar2(500),
    created_by     varchar2(100),
    created_date   timestamp      default systimestamp not null
);

create table PUR_RETURN_D (
    pret_dtl_id    number(10)     generated always as identity primary key,
    pret_id        number(10)     not null references PUR_RETURN_H(pret_id) on delete cascade,
    pur_dtl_id     number(10)     references PUR_DETAIL(pur_dtl_id),
    med_id         number(10)     not null references MED_MST(med_id),
    batch_id       number(10),
    qty            number(12,3)   not null check (qty > 0),
    rate           number(15,4)   not null,
    amount         number(15,2)   not null
);

--------------------------------------------------------------------------------
-- INV - Inventory (batch + warehouse wise)
--------------------------------------------------------------------------------
create table INV_BATCH (
    batch_id       number(10)     generated always as identity primary key,
    med_id         number(10)     not null references MED_MST(med_id),
    batch_no       varchar2(100)  not null,
    expiry_date    date           not null,
    mfg_date       date,
    purchase_rate  number(15,4),
    sale_price     number(15,4),
    received_qty   number(12,3)   default 0 not null,
    status         varchar2(1)    default 'A' not null check (status in ('A','I')),
    created_by     varchar2(100),
    created_date   timestamp      default systimestamp not null,
    constraint uq_inv_batch unique (med_id, batch_no)
);
create index idx_inv_batch_med    on INV_BATCH(med_id);
create index idx_inv_batch_expiry on INV_BATCH(expiry_date);

create table INV_STOCK (
    stock_id       number(10)     generated always as identity primary key,
    warehouse_id   number(10)     not null references ORG_WAREHOUSE(warehouse_id),
    batch_id       number(10)     not null references INV_BATCH(batch_id),
    qty_on_hand    number(12,3)   default 0 not null check (qty_on_hand >= 0),
    updated_date   timestamp      default systimestamp not null,
    constraint uq_inv_stock unique (warehouse_id, batch_id)
);
create index idx_inv_stock_wh    on INV_STOCK(warehouse_id);
create index idx_inv_stock_batch on INV_STOCK(batch_id);

create table INV_LEDGER (
    ledger_id      number(18)     generated always as identity primary key,
    trans_date     timestamp      default systimestamp not null,
    trans_type     varchar2(20)   not null
                   check (trans_type in ('PURCHASE','SALE','SALES_RETURN','PURCHASE_RETURN',
                                          'ADJUST_IN','ADJUST_OUT','TRANSFER_OUT','TRANSFER_IN',
                                          'DAMAGED','EXPIRED')),
    ref_type       varchar2(20),
    ref_id         number(10),
    ref_no         varchar2(40),
    med_id         number(10)     not null references MED_MST(med_id),
    batch_id       number(10)     references INV_BATCH(batch_id),
    warehouse_id   number(10)     not null references ORG_WAREHOUSE(warehouse_id),
    qty            number(12,3)   not null,          -- signed: + in, - out
    rate           number(15,4),
    balance_qty    number(12,3),                   -- stock on hand after txn (per wh+batch)
    narration      varchar2(500),
    created_by     varchar2(100),
    created_date   timestamp      default systimestamp not null
);
create index idx_invled_med  on INV_LEDGER(med_id);
create index idx_invled_date on INV_LEDGER(trans_date);
create index idx_invled_ref  on INV_LEDGER(ref_type, ref_id);
create index idx_invled_batch on INV_LEDGER(batch_id);
create index idx_invled_wh   on INV_LEDGER(warehouse_id);

create table INV_ADJUST_H (
    adj_id         number(10)     generated always as identity primary key,
    adj_no         varchar2(40)   not null unique,
    adj_date       timestamp      default systimestamp not null,
    branch_id      number(10)     not null references ORG_BRANCH(branch_id),
    warehouse_id   number(10)     not null references ORG_WAREHOUSE(warehouse_id),
    adj_type       varchar2(20)   not null check (adj_type in ('ADJUST','DAMAGED','EXPIRED','TRANSFER')),
    to_warehouse_id number(10)    references ORG_WAREHOUSE(warehouse_id),
    reason         varchar2(500),
    status         varchar2(10)   default 'CONFIRMED' check (status in ('DRAFT','CONFIRMED','CANCELLED')),
    created_by     varchar2(100),
    created_date   timestamp      default systimestamp not null
);

create table INV_ADJUST_D (
    adj_dtl_id     number(10)     generated always as identity primary key,
    adj_id         number(10)     not null references INV_ADJUST_H(adj_id) on delete cascade,
    med_id         number(10)     not null references MED_MST(med_id),
    batch_id       number(10)     not null references INV_BATCH(batch_id),
    qty            number(12,3)   not null check (qty > 0),
    rate           number(15,4)
);

--------------------------------------------------------------------------------
-- SAL - Sales / POS
--------------------------------------------------------------------------------
create table SAL_HEADER (
    sal_id         number(10)     generated always as identity primary key,
    inv_no         varchar2(40)   not null unique,
    branch_id      number(10)     not null references ORG_BRANCH(branch_id),
    warehouse_id   number(10)     not null references ORG_WAREHOUSE(warehouse_id),
    customer_id    number(10)     references PAR_CUSTOMER(customer_id),
    cashier_id     number(10),                        -- FK to SEC_USER added later
    sale_date      timestamp      default systimestamp not null,
    status         varchar2(10)   default 'CONFIRMED' not null
                   check (status in ('DRAFT','CONFIRMED','CANCELLED','RETURNED')),
    subtotal       number(15,2)   default 0 not null,
    discount_type  varchar2(10)   default 'NONE' not null check (discount_type in ('NONE','PERCENT','FIXED')),
    discount_value number(15,2)   default 0 not null,
    discount_amt   number(15,2)   default 0 not null,
    net_amount     number(15,2)   default 0 not null,
    paid_amount    number(15,2)   default 0 not null,
    change_amount  number(15,2)   default 0 not null,
    due_amount     number(15,2)   default 0 not null,
    payment_method varchar2(30),
    notes          varchar2(1000),
    created_by     varchar2(100),
    created_date   timestamp      default systimestamp not null,
    cancelled_by   varchar2(100),
    cancelled_date timestamp
);
create index idx_sal_date     on SAL_HEADER(sale_date);
create index idx_sal_customer on SAL_HEADER(customer_id);
create index idx_sal_status   on SAL_HEADER(status);
create index idx_sal_branch   on SAL_HEADER(branch_id);

create table SAL_DETAIL (
    sal_dtl_id     number(10)     generated always as identity primary key,
    sal_id         number(10)     not null references SAL_HEADER(sal_id) on delete cascade,
    med_id         number(10)     not null references MED_MST(med_id),
    batch_id       number(10)     references INV_BATCH(batch_id),
    batch_no       varchar2(100),
    expiry_date    date,
    qty            number(12,3)   not null check (qty > 0),
    rate           number(15,4)   not null check (rate >= 0),
    amount         number(15,2)   not null
);
create index idx_saldtl_sal on SAL_DETAIL(sal_id);
create index idx_saldtl_med on SAL_DETAIL(med_id);

create table SAL_PAYMENT (
    salpay_id      number(10)     generated always as identity primary key,
    sal_id         number(10)     not null references SAL_HEADER(sal_id) on delete cascade,
    pay_seq        number(3)      default 1 not null,
    payment_method varchar2(30)   not null,
    account_id     number(10),
    amount         number(15,2)   not null check (amount > 0),
    created_by     varchar2(100),
    created_date   timestamp      default systimestamp not null
);
create index idx_salpay_sal on SAL_PAYMENT(sal_id);

create table SAL_RETURN_H (
    sret_id        number(10)     generated always as identity primary key,
    sret_no        varchar2(40)   not null unique,
    sal_id         number(10)     not null references SAL_HEADER(sal_id),
    customer_id    number(10)     references PAR_CUSTOMER(customer_id),
    branch_id      number(10)     not null references ORG_BRANCH(branch_id),
    return_date    timestamp      default systimestamp not null,
    total_amount   number(15,2)   not null,
    cash_amount    number(15,2)   default 0 not null,  -- portion refunded in cash/bank
    refund_method  varchar2(30),
    status         varchar2(10)   default 'CONFIRMED' check (status in ('CONFIRMED','CANCELLED')),
    reason         varchar2(500),
    created_by     varchar2(100),
    created_date   timestamp      default systimestamp not null
);

create table SAL_RETURN_D (
    sret_dtl_id    number(10)     generated always as identity primary key,
    sret_id        number(10)     not null references SAL_RETURN_H(sret_id) on delete cascade,
    sal_dtl_id     number(10)     not null references SAL_DETAIL(sal_dtl_id),
    med_id         number(10)     not null references MED_MST(med_id),
    batch_id       number(10)     references INV_BATCH(batch_id),
    qty            number(12,3)   not null check (qty > 0),
    rate           number(15,4)   not null,
    amount         number(15,2)   not null
);

--------------------------------------------------------------------------------
-- FIN - Finance / Accounting / Expenses
--------------------------------------------------------------------------------
create table FIN_ACCOUNT (
    account_id     number(10)     generated always as identity primary key,
    account_code   varchar2(30)   not null unique,
    account_name   varchar2(300)  not null,
    account_type   varchar2(12)   not null
                   check (account_type in ('ASSET','LIABILITY','EQUITY','INCOME','EXPENSE')),
    sub_type       varchar2(30),   -- CASH,BANK,AR,AP,INVENTORY,COGS,SALES,PURCHASE,EXPENSE,OTHER
    parent_id      number(10)     references FIN_ACCOUNT(account_id),
    is_group       varchar2(1)    default 'N' check (is_group in ('Y','N')),
    status         varchar2(1)    default 'A' not null check (status in ('A','I')),
    created_by     varchar2(100),
    created_date   timestamp      default systimestamp not null
);
create index idx_finacct_type on FIN_ACCOUNT(account_type);

create table FIN_JOURNAL_H (
    je_id          number(10)     generated always as identity primary key,
    je_no          varchar2(40)   not null unique,
    je_date        timestamp      default systimestamp not null,
    narration      varchar2(1000),
    ref_type       varchar2(20),   -- SALE,PURCHASE,SALE_RETURN,PURCHASE_RETURN,PAYMENT,EXPENSE,ADJUST,OPENING
    ref_id         number(10),
    ref_no         varchar2(40),
    status         varchar2(10)   default 'POSTED' check (status in ('DRAFT','POSTED','REVERSED')),
    created_by     varchar2(100),
    created_date   timestamp      default systimestamp not null,
    reversed_je_id number(10)     references FIN_JOURNAL_H(je_id)
);
create index idx_je_date on FIN_JOURNAL_H(je_date);
create index idx_je_ref  on FIN_JOURNAL_H(ref_type, ref_id);

create table FIN_JOURNAL_D (
    je_dtl_id      number(10)     generated always as identity primary key,
    je_id          number(10)     not null references FIN_JOURNAL_H(je_id) on delete cascade,
    account_id     number(10)     not null references FIN_ACCOUNT(account_id),
    dr_amount      number(15,2)   default 0 check (dr_amount >= 0),
    cr_amount      number(15,2)   default 0 check (cr_amount >= 0),
    narration      varchar2(500),
    check ((dr_amount > 0 and cr_amount = 0) or (cr_amount > 0 and dr_amount = 0) or (dr_amount = 0 and cr_amount = 0)),
    check (dr_amount + cr_amount > 0)
);
create index idx_jedtj_je on FIN_JOURNAL_D(je_id);
create index idx_jedtj_acct on FIN_JOURNAL_D(account_id);

create table FIN_EXPENSE_CATEGORY (
    exp_cat_id     number(10)     generated always as identity primary key,
    cat_name       varchar2(200)  not null unique,
    gl_account_id  number(10)     references FIN_ACCOUNT(account_id),
    status         varchar2(1)    default 'A' not null check (status in ('A','I'))
);

create table FIN_EXPENSE (
    exp_id         number(10)     generated always as identity primary key,
    exp_no         varchar2(40)   not null unique,
    exp_cat_id     number(10)     references FIN_EXPENSE_CATEGORY(exp_cat_id),
    branch_id      number(10)     references ORG_BRANCH(branch_id),
    exp_date       timestamp      default systimestamp not null,
    amount         number(15,2)   not null check (amount > 0),
    payment_method varchar2(30)   not null,
    account_id     number(10)     references FIN_ACCOUNT(account_id),
    description    varchar2(1000),
    created_by     varchar2(100),
    created_date   timestamp      default systimestamp not null
);
create index idx_exp_date on FIN_EXPENSE(exp_date);

--------------------------------------------------------------------------------
-- SEC - Security
--------------------------------------------------------------------------------
create table SEC_ROLE (
    role_id        number(10)     generated always as identity primary key,
    role_name      varchar2(50)   not null unique,
    description    varchar2(300)
);

create table SEC_PERMISSION (
    perm_id        number(10)     generated always as identity primary key,
    perm_code      varchar2(60)   not null unique,  -- e.g. POS.ACCESS, MEDS.MANAGE
    perm_name      varchar2(200)  not null,
    module         varchar2(50)   not null
);

create table SEC_ROLE_PERMISSION (
    role_id        number(10)     not null references SEC_ROLE(role_id) on delete cascade,
    perm_id        number(10)     not null references SEC_PERMISSION(perm_id) on delete cascade,
    constraint pk_role_perm primary key (role_id, perm_id)
);

create table SEC_USER (
    user_id        number(10)     generated always as identity primary key,
    username       varchar2(100)  not null unique,
    password_hash  varchar2(200)  not null,
    full_name      varchar2(200)  not null,
    role_id        number(10)     not null references SEC_ROLE(role_id),
    branch_id      number(10)     references ORG_BRANCH(branch_id),
    email          varchar2(200),
    phone          varchar2(50),
    is_active      varchar2(1)    default 'Y' not null check (is_active in ('Y','N')),
    last_login     timestamp,
    created_by     varchar2(100),
    created_date   timestamp      default systimestamp not null,
    password_changed_date timestamp
);

--------------------------------------------------------------------------------
-- AUD - Audit log
--------------------------------------------------------------------------------
create table AUD_LOG (
    log_id         number(18)     generated always as identity primary key,
    event_date     timestamp      default systimestamp not null,
    username       varchar2(100),
    action         varchar2(50)   not null,   -- LOGIN,LOGOUT,CREATE,UPDATE,DELETE,POST,CANCEL,PRINT
    module         varchar2(50),
    entity         varchar2(100),
    entity_id      varchar2(100),
    details        varchar2(4000)
);
create index idx_aud_date on AUD_LOG(event_date);
create index idx_aud_user on AUD_LOG(username);
create index idx_aud_mod  on AUD_LOG(module, entity);

--------------------------------------------------------------------------------
-- Views for reporting / accounting
--------------------------------------------------------------------------------
create or replace view V_STOCK_ONHAND as
select s.warehouse_id, w.warehouse_name, w.branch_id, br.branch_name,
       b.med_id, m.med_name, m.med_code, b.batch_id, b.batch_no, b.expiry_date,
       s.qty_on_hand
from   INV_STOCK s
join   INV_BATCH b on b.batch_id = s.batch_id
join   MED_MST   m on m.med_id   = b.med_id
join   ORG_WAREHOUSE w on w.warehouse_id = s.warehouse_id
join   ORG_BRANCH br on br.branch_id = w.branch_id;

create or replace view V_MED_STOCK_SUMMARY as
select m.med_id, m.med_name, m.med_code, m.barcode, m.sale_price, m.reorder_level,
       nvl(sum(s.qty_on_hand),0) as total_qty,
       min(b.expiry_date) keep (dense_rank first order by b.expiry_date) as earliest_expiry
from   MED_MST m
left join INV_BATCH b on b.med_id = m.med_id
left join INV_STOCK s on s.batch_id = b.batch_id and s.qty_on_hand > 0
where  m.status = 'A'
group  by m.med_id, m.med_name, m.med_code, m.barcode, m.sale_price, m.reorder_level;

create or replace view V_BATCH_STOCK as
select b.med_id, m.med_name, m.med_code, b.batch_id, b.batch_no, b.expiry_date,
       b.purchase_rate, b.sale_price,
       nvl((select sum(s.qty_on_hand) from INV_STOCK s where s.batch_id=b.batch_id),0) as qty_on_hand
from   INV_BATCH b
join   MED_MST m on m.med_id = b.med_id
where  b.status='A';

create or replace view V_LOW_STOCK as
select * from V_MED_STOCK_SUMMARY where total_qty <= reorder_level;

create or replace view V_EXPIRY_ALERT as
select b.med_id, m.med_name, m.med_code, b.batch_id, b.batch_no, b.expiry_date,
       (select sum(s.qty_on_hand) from INV_STOCK s where s.batch_id=b.batch_id) as qty_on_hand,
       case when b.expiry_date < trunc(sysdate) then 'EXPIRED'
            when b.expiry_date <= trunc(sysdate) + nvl((select near_expiry_days from ORG_COMPANY where rownum=1),90) then 'NEAR_EXPIRY'
            else 'OK' end as expiry_status
from   INV_BATCH b
join   MED_MST m on m.med_id = b.med_id
where  b.status='A'
  and  (select sum(s.qty_on_hand) from INV_STOCK s where s.batch_id=b.batch_id) > 0;

create or replace view V_SALES_DAILY as
select trunc(sale_date) as sale_date, count(*) as invoice_count, sum(net_amount) as total_sales,
       sum(due_amount) as total_due
from   SAL_HEADER where status='CONFIRMED' group by trunc(sale_date);

create or replace view V_PARTY_BALANCE as
-- Customer: + = customer owes us.  Supplier: + = we owe supplier.
-- balance = opening + billed - returned - kept_at_pos + cash_refunded - later_payments/credits
select 'C' as party_type, c.customer_id as party_id, c.customer_name as party_name, c.phone,
       c.opening_balance
       + nvl((select sum(h.net_amount) from SAL_HEADER h where h.customer_id=c.customer_id and h.status='CONFIRMED'),0)
       - nvl((select sum(r.total_amount) from SAL_RETURN_H r join SAL_HEADER h on h.sal_id=r.sal_id
              where h.customer_id=c.customer_id and r.status='CONFIRMED'),0)
       - nvl((select sum(h.paid_amount - h.change_amount) from SAL_HEADER h where h.customer_id=c.customer_id and h.status='CONFIRMED'),0)
       + nvl((select sum(p.amount) from PAR_PAYMENT p where p.party_type='C' and p.party_id=c.customer_id and p.is_refund='Y'),0)
       - nvl((select sum(p.amount) from PAR_PAYMENT p where p.party_type='C' and p.party_id=c.customer_id and p.is_refund='N'),0) as balance
from PAR_CUSTOMER c
union all
select 'S', s.supplier_id, s.supplier_name, s.phone,
       s.opening_balance
       + nvl((select sum(h.net_amount) from PUR_HEADER h where h.supplier_id=s.supplier_id and h.status='CONFIRMED'),0)
       - nvl((select sum(r.total_amount) from PUR_RETURN_H r join PUR_HEADER h on h.pur_id=r.pur_id
              where h.supplier_id=s.supplier_id and r.status='CONFIRMED'),0)
       + nvl((select sum(p.amount) from PAR_PAYMENT p where p.party_type='S' and p.party_id=s.supplier_id and p.is_refund='Y'),0)
       - nvl((select sum(p.amount) from PAR_PAYMENT p where p.party_type='S' and p.party_id=s.supplier_id and p.is_refund='N'),0) as balance
from PAR_SUPPLIER s;

create or replace view V_TRIAL_BALANCE as
select a.account_id, a.account_code, a.account_name, a.account_type, a.sub_type,
       nvl((select sum(dr_amount-cr_amount) from FIN_JOURNAL_D d join FIN_JOURNAL_H h on h.je_id=d.je_id
            where d.account_id=a.account_id and h.status='POSTED'),0) as balance
from   FIN_ACCOUNT a where a.is_group='N';

create or replace view V_CASHBOOK as
select h.je_date, h.je_no, h.narration as je_narration, d.narration,
       d.dr_amount, d.cr_amount, d.dr_amount - d.cr_amount as running_balance
from   FIN_JOURNAL_D d
join   FIN_JOURNAL_H h on h.je_id = d.je_id
join   FIN_ACCOUNT  a on a.account_id = d.account_id
where  h.status='POSTED' and a.sub_type in ('CASH','BANK')
order  by h.je_date, h.je_id, d.je_dtl_id;

--------------------------------------------------------------------------------
-- Cross-module foreign keys
--------------------------------------------------------------------------------
alter table PAR_PAYMENT add constraint fk_parpay_account foreign key (account_id) references FIN_ACCOUNT(account_id);
alter table SAL_PAYMENT  add constraint fk_salpay_account foreign key (account_id) references FIN_ACCOUNT(account_id);
alter table SAL_HEADER  add constraint fk_sal_cashier foreign key (cashier_id) references SEC_USER(user_id);
alter table PUR_RETURN_D add constraint fk_prtdtl_batch foreign key (batch_id) references INV_BATCH(batch_id);

commit;
