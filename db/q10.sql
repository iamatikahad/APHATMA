set pages 0 lines 200 feedback off heading off long 100000
select count(*) from all_source where owner='APEX_230200' and name='WWV_FLOW_IMP';
select line, substr(text,1,120) from all_source where owner='APEX_230200' and name='WWV_FLOW_IMP' and upper(text) like '%OFFSET%' order by line;
