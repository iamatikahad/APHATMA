set pages 0 lines 400 feedback off heading off
select object_name from all_procedures where owner='APEX_230200' and object_name like '%LIST%' and object_name like '%CREATE%' order by 1;
select object_name from all_procedures where owner='APEX_230200' and object_name='CREATE_LIST';
select package_name from all_arguments where owner='APEX_230200' and object_name like 'CREATE_LIST%' group by package_name, object_name;
