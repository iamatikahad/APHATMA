set pages 0 lines 300 feedback off heading off
select table_name from all_tables where owner='APEX_230200' and table_name like '%DISPLAY_POINT%' or table_name like '%PLUG%POINT%';
select plug_display_point, count(*) from apex_230200.wwv_flow_page_plugs group by plug_display_point order by 2 desc;
