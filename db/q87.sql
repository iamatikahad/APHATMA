set pages 0 lines 200 feedback off heading off long 100000
select line, substr(text,1,150) from all_source where owner='APEX_230200' and name='WWV_FLOW_IMP_SHARED' and type='PACKAGE' and upper(text) like '%CREATE_AUTHENTICATION%' order by line;
select line, substr(text,1,150) from all_source where owner='APEX_230200' and name='WWV_FLOW_IMP_SHARED' and type='PACKAGE' and upper(text) like '%CREATE_LIST%' order by line;
