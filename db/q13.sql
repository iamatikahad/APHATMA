set pages 0 lines 200 feedback off heading off long 100000
select line, substr(text,1,140) from all_source where owner='APEX_230200' and name='WWV_FLOW_IMP' and type='PACKAGE BODY' and upper(text) like '%FUNCTION ID%' order by line;
select line, substr(text,1,140) from all_source where owner='APEX_230200' and name='WWV_FLOW_IMP' and type='PACKAGE BODY' and upper(text) like '%g_id_offset%' order by line;
