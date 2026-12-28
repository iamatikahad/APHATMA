set pages 0 lines 200 feedback off heading off long 100000
select line, substr(text,1,140) from all_source where owner='APEX_230200' and name='WWV_FLOW_IMP' and line between 160 and 230 order by line;
select line, substr(text,1,140) from all_source where owner='APEX_230200' and name='WWV_FLOW_IMP' and line between 40 and 60 order by line;
