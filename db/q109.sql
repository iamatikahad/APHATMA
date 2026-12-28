set pages 0 lines 400 feedback off heading off
select table_name, listagg(column_name,',') within group (order by column_id) cols
from all_tab_columns where owner='APEX_230200' and table_name in ('WWV_FLOW_PAGE_PLUG_TEMPLATES','WWV_FLOW_FIELD_TEMPLATES','WWV_FLOW_BUTTON_TEMPLATES','WWV_FLOW_LIST_TEMPLATES','WWV_FLOW_MENU_TEMPLATES')
group by table_name;
