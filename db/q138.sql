set pages 0 lines 300 feedback off heading off
select object_name from all_arguments where owner='APEX_230200' and object_name like '%USERNAME%' group by object_name;
select distinct object_name from all_arguments where owner='APEX_230200' and (object_name like 'GET_%USER%' or object_name like '%APP_USER%' or object_name like 'V%') group by object_name order by 1;
