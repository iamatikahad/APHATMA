set pages 0 lines 200 feedback off heading off long 100000
select line, substr(text,1,140) from all_source where owner='APEX_230200' and name='WWV_FLOW_IMP' and (upper(text) like '%FUNCTION ID%' or upper(text) like '%g_id_offset%' or upper(text) like '%SET_OFFSET%' or upper(text) like '%ORIGINAL_APP%') order by line;
