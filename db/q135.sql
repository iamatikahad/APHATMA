set pages 0 lines 300 feedback off heading off
select c.constraint_name, cc.column_name, c.search_condition from all_constraints c join all_cons_columns cc on c.constraint_name=cc.constraint_name and c.owner=cc.owner where c.owner='APEX_230200' and c.table_name='WWV_FLOW_AUTHENTICATIONS' and c.constraint_type='C';
select column_name from all_tab_columns where owner='APEX_230200' and table_name='WWV_FLOW_AUTHENTICATIONS' order by column_id;
