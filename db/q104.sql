set pages 0 lines 300 feedback off heading off
select 'STEPTMPL', id, name from apex_230200.wwv_flow_step_templates where flow_id=100 order by name;
select 'REGTMPL', id, name from apex_230200.wwv_flow_region_templates where flow_id=100 order by name;
select 'FIELDTMPL', id, name from apex_230200.wwv_flow_field_templates where flow_id=100 order by name;
select 'BTNTMPL', id, name from apex_230200.wwv_flow_button_templates where flow_id=100 order by name;
select 'LISTTMPL', id, name from apex_230200.wwv_flow_list_templates where flow_id=100 order by name;
select 'MENUTMPL', id, name from apex_230200.wwv_flow_menu_templates where flow_id=100 order by name;
