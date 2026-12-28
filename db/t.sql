insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('1000','Assets','ASSET',null,'Y','SYSTEM');
commit;
select account_id, account_code from FIN_ACCOUNT;
