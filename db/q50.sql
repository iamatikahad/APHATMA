set pages 0 lines 200 feedback off heading off long 100000
select distinct name, type from all_source where owner='APEX_230200' and name like 'WWV_FLOW_T_EXPORT%';
