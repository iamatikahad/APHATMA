set pages 0 lines 300 feedback off heading off
select plug_source_type, count(*) from apex_230200.wwv_flow_page_plugs group by plug_source_type order by 2 desc;
select plug_source_type, count(*) from apex_230200.wwv_flow_page_items group by plug_source_type order by 2 desc;
select display_as, count(*) from apex_230200.wwv_flow_page_items group by display_as order by 2 desc;
