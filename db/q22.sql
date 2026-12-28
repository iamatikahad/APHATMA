set pages 0 lines 200 feedback off heading off long 100000
select line, substr(text,1,160) from all_source where owner='APEX_230200' and name='WWV_IMP_WORKSPACE' and type='PACKAGE' and line between 30 and 80 order by line;
