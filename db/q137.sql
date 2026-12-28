set pages 0 lines 200 feedback off heading off
select object_name from all_procedures where owner='APEX_230200' and object_name like '%USERNAME%' order by 1;
select object_name from all_procedures where owner='APEX_230200' and object_name like '%SESSION_USER%' or object_name like '%AUTHENTICAT%' order by 1;
