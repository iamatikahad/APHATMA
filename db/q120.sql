set pages 0 lines 300 feedback off heading off
select id, name, alias, step_template, page_mode from apex_230200.wwv_flow_steps where flow_id=100;
select id, plug_name, plug_source_type from apex_230200.wwv_flow_page_plugs where flow_id=100;
