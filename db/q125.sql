set pages 0 lines 300 feedback off heading off
select template_name, internal_name from apex_230200.wwv_flow_field_templates where flow_id=100 order by template_name;
select template_name, internal_name from apex_230200.wwv_flow_button_templates where flow_id=100 order by template_name;
select plug_display_point from apex_230200.wwv_flow_plug_tmpl_disp_points where flow_id=100 or flow_id=0 order by 1;
