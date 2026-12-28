set pages 0 lines 300 feedback off heading off
select table_name from all_tables where owner='APEX_230200' and table_name like '%ITEM%' order by 1;
select display_as, count(*) c from apex_230200.wwv_flow_page_items_display group by display_as;
