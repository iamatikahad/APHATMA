set pages 0 lines 200 feedback off heading off long 100000
select line, substr(text,1,150) from all_source where owner='APEX_230200' and name='WWV_FLOW_IMP_PAGE' and type='PACKAGE' and line between 343 and 580 order by line;
