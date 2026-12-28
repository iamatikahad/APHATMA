set pages 0 lines 200 feedback off heading off long 100000
select line, text from all_source where owner='APEX_230200' and name='WWV_FLOW_T_EXPORT_FILE' and type='TYPE SPEC' order by line;
select line, text from all_source where owner='APEX_230200' and name='WWV_FLOW_T_EXPORT_FILES' and type='TYPE SPEC' order by line;
