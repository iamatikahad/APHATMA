set pages 0 lines 400 feedback off heading off long 100000 numwidth 30
select internal_name, to_char(id,'9999999999999999999') id from apex_230200.wwv_flow_list_templates where flow_id=100;
select to_char(id,'9999999999999999999') id, name from apex_230200.wwv_flow_button_templates where flow_id=100;
select id, name, list_type from apex_230200.wwv_flow_lists where flow_id=100;
