set pages 0 lines 200 feedback off heading off
select object_name from all_objects where owner='APEX_230200' and object_type='PACKAGE' and (object_name like '%UNINSTALL%' or object_name like '%REMOVE%' or object_name like '%DELETE_APP%') order by 1;
select distinct owner||'.'||object_name from all_objects where owner='APEX_230200' and object_name like '%UNINSTALL%';
