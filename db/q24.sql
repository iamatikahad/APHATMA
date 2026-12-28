set pages 0 lines 200 feedback off heading off long 100000
select line, substr(text,1,160) from all_source where owner='APEX_230200' and name='WWV_FLOW_IMP' and type='PACKAGE' and (upper(text) like '%OFFSET%' or upper(text like '%ID_OFFSET%') order by line;
