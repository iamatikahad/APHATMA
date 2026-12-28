set pages 0 lines 300 feedback off heading off
select table_name from all_tables where owner='APEX_230200' and (table_name like '%PLUG%' or table_name like '%REGION%') order by 1;
