set pages 0 lines 300 feedback off heading off
select 'T', id, name from apex_230200.wwv_flow_templates where flow_id=100 order by name;
select 'PT', id, name from apex_230200.wwv_flow_page_plug_templates where flow_id=100 order by name;
select 'FT', id, field_template from apex_230200.wwv_flow_field_templates where flow_id=100 order by field_template;
select 'BT', id, button_template from apex_230200.wwv_flow_button_templates where flow_id=100 order by button_template;
select 'LT', id, list_template from apex_230200.wwv_flow_list_templates where flow_id=100 order by list_template;
select 'MT', id, menu_template from apex_230200.wwv_flow_menu_templates where flow_id=100 order by menu_template;
