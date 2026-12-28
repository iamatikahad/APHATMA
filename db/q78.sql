set pages 0 lines 400 feedback off heading off long 100000 numwidth 30
select internal_name, to_char(id,'9999999999999999999') id from apex_230200.wwv_flow_page_plug_templates where flow_id=100 and internal_name in ('STANDARD','INTERACTIVE_REPORT','BUTTONS_CONTAINER','CARDS_CONTAINER','TITLE_BAR','CONTENT_BLOCK') order by internal_name;
select internal_name, to_char(id,'9999999999999999999') id from apex_230200.wwv_flow_templates where flow_id=100 and internal_name='STANDARD';
select internal_name, to_char(id,'9999999999999999999') id from apex_230200.wwv_flow_field_templates where flow_id=100 order by internal_name;
