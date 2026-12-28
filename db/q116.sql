set pages 0 lines 300 feedback off heading off long 4000
select column_name from all_tab_columns where owner='APEX_230200' and table_name='WWV_FLOW_PAGE_PLUGS' and column_name like '%SOURCE%' or table_name='WWV_FLOW_PAGE_PLUGS' and column_name like '%TYPE%';
select pl.id, pl.flow_id, substr(pl.plug_name,1,40) nm, pl.plug_source_type, substr(pl.plug_source,1,250) src
from apex_230200.wwv_flow_page_plugs pl
where pl.plug_source_type like 'NATIVE_REPORT%' and rownum<=6;
