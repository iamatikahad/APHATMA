set define off feedback on verify off
-- ============ UPGRADE: dynamic masters + security ============

-- Generic names master
create table MED_GENERIC (
  generic_id   number generated always as identity primary key,
  generic_name varchar2(150) not null unique,
  description  varchar2(300),
  status       char(1) default 'A' not null check (status in ('A','I')),
  created_date timestamp default systimestamp not null
);

-- link medicines to generic master (keep generic_name text as display fallback)
alter table MED_MST add (generic_id number references MED_GENERIC(generic_id));
create index idx_med_mst_generic on MED_MST(generic_id);

-- backfill generics from existing free-text values
insert into MED_GENERIC(generic_name)
  select distinct generic_name from MED_MST where generic_name is not null;
update MED_MST m set generic_id = (select g.generic_id from MED_GENERIC g where g.generic_name=m.generic_name)
 where m.generic_name is not null;

-- Payment methods master
create table FIN_PAYMENT_METHOD (
  method_id   number generated always as identity primary key,
  method_code varchar2(20) not null unique,
  method_name varchar2(60) not null,
  gl_sub_type varchar2(20),           -- CASH / BANK / null
  is_active   char(1) default 'Y' not null check (is_active in ('Y','N')),
  sort_order  number default 0,
  created_date timestamp default systimestamp not null
);
insert into FIN_PAYMENT_METHOD(method_code,method_name,gl_sub_type,sort_order) values
 ('CASH','Cash','CASH',1),
 ('CARD','Card / POS','BANK',2),
 ('MOBILE','Mobile Banking','BANK',3),
 ('BANK','Bank Transfer','BANK',4),
 ('CHEQUE','Cheque','BANK',5);

-- Reasons master (returns / adjustments)
create table ORG_REASON (
  reason_id   number generated always as identity primary key,
  reason_type varchar2(20) not null check (reason_type in ('RETURN','ADJUST','EXPENSE')),
  reason_name varchar2(120) not null,
  status      char(1) default 'A' not null check (status in ('A','I')),
  created_date timestamp default systimestamp not null,
  unique (reason_type, reason_name)
);
insert into ORG_REASON(reason_type,reason_name) values
 ('RETURN','Customer changed mind'),('RETURN','Damaged / expired product'),
 ('RETURN','Wrong item billed'),('RETURN','Other'),
 ('ADJUST','Physical count correction'),('ADJUST','Damaged stock'),
 ('ADJUST','Expired stock write-off'),('ADJUST','Found stock'),
 ('EXPENSE','Recurring expense');

-- Refresh token storage for secure session rotation
create table SEC_REFRESH_TOKEN (
  token_id    number generated always as identity primary key,
  user_id     number not null references SEC_USER(user_id),
  token_hash  varchar2(64) not null unique,
  expires_at  timestamp not null,
  revoked     char(1) default 'N' not null,
  created_date timestamp default systimestamp not null
);
create index idx_refresh_user on SEC_REFRESH_TOKEN(user_id);

-- indexes for hot paths
create index idx_sal_header_date on SAL_HEADER(sale_date,status);
create index idx_pur_header_date on PUR_HEADER(pur_date,status);
create index idx_sal_detail_sal on SAL_DETAIL(sal_id);
create index idx_pur_detail_pur on PUR_DETAIL(pur_id);
create index idx_inv_stock_batch on INV_STOCK(batch_id,warehouse_id);
create index idx_inv_ledger_med on INV_LEDGER(med_id,trans_date);
create index idx_journal_d_acct on FIN_JOURNAL_D(account_id);
create index idx_med_mst_search on MED_MST(med_name,generic_name,med_code,barcode);
create index idx_par_cust_name on PAR_CUSTOMER(customer_name);
create index idx_par_supp_name on PAR_SUPPLIER(supplier_name);

commit;
