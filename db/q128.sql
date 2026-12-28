set pages 0 lines 400 feedback off heading off
select distinct object_name from all_procedures where owner='APEX_230200' and object_name like 'CREATE_%' order by 1;
