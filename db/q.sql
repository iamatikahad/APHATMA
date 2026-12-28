set lines 200 pages 100
select table_name from all_tables where owner='APEX_230200' and table_name like 'WWV_FLOW%UI%' or table_name like 'WWV_FLOW%INTERFACE%';
select column_name from all_tab_columns where owner='APEX_230200' and table_name='WWV_FLOWS' and column_name like '%UI%' or (owner='APEX_230200' and table_name='WWV_FLOWS' and column_name like '%THEME%');
exit
