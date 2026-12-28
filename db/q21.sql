set pages 0 lines 200 feedback off heading off long 100000
select name, type, count(*) from all_source where owner='APEX_230200' and name in ('WWV_FLOW_APPLICATION_INSTALL','WWV_FLOW_IMP_PARSER','WWV_IMP_WORKSPACE','WWV_IMP_UTIL') group by name, type;
select name, type, line, substr(text,1,140) from all_source where owner='APEX_230200' and name='WWV_IMP_WORKSPACE' and (upper(text) like '%ORIGINAL_APP%' or upper(text) like '%OFFSET%') order by line;
