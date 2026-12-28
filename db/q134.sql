set pages 0 lines 300 feedback off heading off
select package_name, object_name from all_arguments where owner='APEX_230200' and object_name='CREATE_AUTHENTICATION' group by package_name, object_name;
select package_name, object_name from all_arguments where owner='APEX_230200' and object_name like 'CREATE_%AUTH%' group by package_name, object_name;
