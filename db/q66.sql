set pages 0 lines 200 feedback off heading off
select table_name from all_tables where owner='APEX_230200' and (table_name like '%PAGES' or table_name='WWV_FLOW_PAGE') order by 1;
