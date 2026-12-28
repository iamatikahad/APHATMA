set pages 0 lines 300 feedback off heading off
select id, name, alias, step_template, protection_level, page_is_public_y_n from apex_230200.wwv_flow_steps where flow_id=100;
select id, plug_name, plug_source_type from apex_230200.wwv_flow_page_plugs where flow_id=100 order by id;
select id, name, display_as, item_plug_id from apex_230200.wwv_flow_step_items where flow_id=100;
select id, process_name, process_point, process_type from apex_230200.wwv_flow_processes where flow_id=100;
