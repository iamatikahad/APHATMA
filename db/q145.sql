set pages 0 lines 300 feedback off heading off
select id, name, alias, protection_level from apex_230200.wwv_flow_steps where flow_id=100;
select id, plug_name, plug_source_type, plug_template from apex_230200.wwv_flow_page_plugs where flow_id=100 order by id;
