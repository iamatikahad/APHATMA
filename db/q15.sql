set pages 0 lines 200 feedback off heading off long 100000
select count(*) from all_source where owner='APEX_230200' and name='WWV_FLOW_IMP' and type='PACKAGE BODY';
select line, substr(text,1,140) from all_source where owner='APEX_230200' and name='WWV_FLOW_IMP' and type='PACKAGE BODY' and (text like '%p_id +%' or text like '%p_id+%' or text like '%g_id_offset%' or upper(text) like '%function id%') order by line;
