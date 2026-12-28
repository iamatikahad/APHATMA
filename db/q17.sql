set pages 0 lines 200 feedback off heading off long 100000
select line, type, substr(text,1,140) from all_source where owner='APEX_230200' and name='WWV_FLOW_IMP' and text like '%g_id_offset%' order by line;
