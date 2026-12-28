set pages 0 lines 300 feedback off heading off
select 'STEP', id, template_name from apex_230200.wwv_flow_templates where flow_id=100 and template_type='PAGE' order by template_name;
select 'REG', id, template_name from apex_230200.wwv_flow_templates where flow_id=100 and template_type='REGION' order by template_name;
select 'FLD', id, template_name from apex_230200.wwv_flow_templates where flow_id=100 and template_type='FIELD' order by template_name;
select 'BTN', id, template_name from apex_230200.wwv_flow_templates where flow_id=100 and template_type='BUTTON' order by template_name;
select 'LIST', id, template_name from apex_230200.wwv_flow_templates where flow_id=100 and template_type='LIST' order by template_name;
select 'MENU', id, template_name from apex_230200.wwv_flow_templates where flow_id=100 and template_type='MENU' order by template_name;
select 'COMP', id, template_name from apex_230200.wwv_flow_templates where flow_id=100 and template_type='COMPONENT' order by template_name;
