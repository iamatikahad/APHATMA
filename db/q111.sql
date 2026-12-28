set pages 0 lines 400 feedback off heading off long 200
select 'STEP|'||id||'|'||name from apex_230200.wwv_flow_templates where flow_id=100 order by name;
select 'PT|'||id||'|'||page_plug_template_name from apex_230200.wwv_flow_page_plug_templates where flow_id=100 order by 3;
select 'FT|'||id||'|'||template_name from apex_230200.wwv_flow_field_templates where flow_id=100 order by 3;
select 'BT|'||id||'|'||template_name from apex_230200.wwv_flow_button_templates where flow_id=100 order by 3;
select 'LT|'||id||'|'||list_template_name from apex_230200.wwv_flow_list_templates where flow_id=100 order by 3;
