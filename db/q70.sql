set pages 0 lines 200 feedback off heading off long 100000
select line, substr(text,1,160) from all_source where owner='APEX_230200' and name='WWV_FLOW_UTILITIES' and upper(text) like '%EXPORT_APPLICATION_TO_CLOB%' order by line;
