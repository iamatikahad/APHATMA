set pages 0 lines 200 feedback off heading off
select id, name, owner, created_on from apex_230200.wwv_flows order by created_on desc fetch first 10 rows only;
select flow_id, count(*) from apex_230200.wwv_flow_page_plug_templates group by flow_id order by 2 desc fetch first 10 rows only;
