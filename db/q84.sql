set pages 0 lines 200 feedback off heading off long 100000
select distinct name from all_source where owner='APEX_230200' and text like 'g_security_group_id%';
