select account_code,account_name,sub_type from fin_account where account_name like '%COGS%' or account_name like '%Cost%' or sub_type='COGS';
select distinct trans_type,ref_type from inv_ledger;
exit;
