set pages 0 lines 200 feedback off heading off
select column_name from all_tab_columns where owner='APEX_230200' and table_name='WWV_FLOW_LISTS' order by column_id;
select count(*) from apex_230200.wwv_flow_lists where security_group_id=1600983178250910;
