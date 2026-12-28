set pages 0 lines 300 feedback off heading off
select column_name from all_tab_columns where owner='APEX_230200' and table_name='WWV_FLOWS' and (column_name like '%AUTH%' or column_name like '%SECURITY%' or column_name like '%LOGIN%' or column_name like '%SCHEME%');
select id, name from apex_230200.wwv_flows where id=100;
