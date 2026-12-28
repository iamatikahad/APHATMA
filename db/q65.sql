set pages 0 lines 200 feedback off heading off
select table_name from all_tables where owner='APEX_230200' and table_name in ('WWV_FLOW_PAGES','WWV_FLOW_PAGE$') ;
select count(*) from apex_230200.wwv_flow_page_plug_templates where flow_id=100;
select count(*) from apex_230200.wwv_flow_list_templates where flow_id=100;
