set define off feedback on verify off
--------------------------------------------------------------------------------
-- Demo/test data cleanup.
-- Removes ALL transactional and business-master demo data created by seed
-- scripts and API tests. Preserves configuration: company, branches,
-- warehouses, roles/permissions/users, chart of accounts, standard payment
-- methods, expense categories, standard reasons.
--------------------------------------------------------------------------------

-- 1) Sales chain
delete from SAL_RETURN_D;
delete from SAL_RETURN_H;
delete from SAL_DETAIL;
delete from SAL_PAYMENT;
delete from SAL_HEADER;

-- 2) Purchase chain
delete from PUR_RETURN_D;
delete from PUR_RETURN_H;
delete from PUR_DETAIL;
delete from PUR_HEADER;

-- 3) Party payments (no FK to headers, but clear before parties)
delete from PAR_PAYMENT;

-- 4) Inventory
delete from INV_LEDGER;
delete from INV_STOCK;
delete from INV_BATCH;
delete from INV_ADJUST_D;
delete from INV_ADJUST_H;

-- 5) Finance
delete from FIN_JOURNAL_D;
delete from FIN_JOURNAL_H;
delete from FIN_EXPENSE;

-- 6) Parties
delete from PAR_CUSTOMER;
delete from PAR_SUPPLIER;

-- 7) Product masters
delete from MED_MST;
delete from MED_GENERIC;
delete from MED_MANUFACTURER;
delete from MED_CATEGORY;
delete from MED_UNIT;
delete from MED_DOSAGE_FORM;

-- 8) Test rows inside configuration masters
delete from FIN_PAYMENT_METHOD where method_name like 'TestPay%';
delete from ORG_REASON where reason_name like 'TestReason%';

-- 9) Logs & sessions
delete from AUD_LOG;
delete from SEC_REFRESH_TOKEN;

-- 10) Restart document numbering for the fresh dataset
update ORG_DOC_SEQUENCE set last_value=0;

commit;
