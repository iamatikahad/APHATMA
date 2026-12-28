set pages 0 lines 200 feedback off heading off
select column_name from all_tab_columns where owner='APEX_230200' and table_name='WWV_FLOW_STEPS' order by column_id fetch first 15 rows only;
