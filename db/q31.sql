set pages 0 lines 200 feedback off heading off
select count(*) from apex_230200.wwv_flow_page_plug_templates;
select id, name, flow_id from apex_230200.wwv_flow_page_plug_templates where flow_id=100 fetch first 30 rows only;
