set pages 0 lines 300 feedback off heading off
select authentication, authentication_id, security_scheme from apex_230200.wwv_flows where id=100;
select table_name from all_tables where owner='APEX_230200' and table_name like '%AUTH%' order by 1;
