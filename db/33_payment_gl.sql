set define off feedback on verify off
--------------------------------------------------------------------------------
-- Payment-method GL routing: dedicated clearing accounts + method mapping
--------------------------------------------------------------------------------
-- 1) Dedicated asset accounts for card / mobile banking tenders
insert into FIN_ACCOUNT(account_code,account_name,account_type,sub_type,is_group,status)
select '1121','Card Clearing Account','ASSET','CARD','N','A' from dual
where not exists (select 1 from FIN_ACCOUNT where account_code='1121');
insert into FIN_ACCOUNT(account_code,account_name,account_type,sub_type,is_group,status)
select '1122','Mobile Banking Account','ASSET','MOBILE','N','A' from dual
where not exists (select 1 from FIN_ACCOUNT where account_code='1122');

-- 2) Map standard payment methods to their GL sub_type
update FIN_PAYMENT_METHOD set gl_sub_type='CASH'   where method_code='CASH';
update FIN_PAYMENT_METHOD set gl_sub_type='CARD'   where method_code='CARD';
update FIN_PAYMENT_METHOD set gl_sub_type='MOBILE' where method_code='MOBILE';
update FIN_PAYMENT_METHOD set gl_sub_type='BANK'   where method_code in ('BANK','CHEQUE');
commit;
