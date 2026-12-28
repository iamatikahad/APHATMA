set pages 0 lines 300 feedback off heading off long 3000
select constraint_name, search_condition from all_constraints where owner='APEX_230200' and table_name='WWV_FLOW_REGION_COLUMNS' and constraint_type='C' and search_condition like '%DISPLAY%';
select distinct display_as from apex_230200.wwv_flow_region_columns;
select distinct column_link from apex_230200.wwv_flow_region_columns where column_link is not null and rownum<10;
