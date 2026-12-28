set pages 0 lines 300 feedback off heading off
select id, name, alias from apex_230200.wwv_flows_stops where flow_id=100;
select count(*) plugs from apex_230200.wwv_flow_page_plugs where flow_id=100;
select min(id), max(id) from apex_230200.wwv_flow_page_plugs where flow_id=100;
