set pages 0 lines 200 feedback off heading off long 100000
select line, substr(text,1,140) from all_source where owner='APEX_230200' and name='WWV_FLOW_IMP' and type='PACKAGE' and line between 43 and 90 order by line;
