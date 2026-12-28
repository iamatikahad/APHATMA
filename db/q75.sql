set pages 0 lines 300 feedback off heading off long 100000
select table_name from all_tables where owner='APEX_230200' and table_name like '%TEMPLATE%' order by 1;
