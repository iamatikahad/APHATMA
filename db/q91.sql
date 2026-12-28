set pages 0 lines 200 feedback off heading off numwidth 30
select internal_name, to_char(id,'9999999999999999999') from apex_230200.wwv_flow_page_plug_templates where flow_id=100 and internal_name in ('COLLAPSIBLE','BLANK_WITH_ATTRIBUTES','TABS_CONTAINER','SEARCH_RESULTS_CONTAINER','ITEM_CONTAINER');
select to_char(id,'9999999999999999999'), template_name from apex_230200.wwv_flow_button_templates where flow_id=100;
select to_char(id,'9999999999999999999'), name from apex_230200.wwv_flow_list_templates where flow_id=100 and internal_name in ('TOP_NAVIGATION_TABS','SIDE_NAVIGATION_MENU');
