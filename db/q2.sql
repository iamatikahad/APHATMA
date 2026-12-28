set pages 0 lines 200 feedback off heading off
select object_name from all_objects where owner='APEX_230200' and object_type='PACKAGE' and (object_name like '%UNINSTALL%' or object_name like '%DELETE%' or object_name like '%REMOVE%') order by 1;
select procedure_name from all_procedures where owner='APEX_230200' and object_name in ('WWV_FLOW_APPLICATION_INSTALL','WWV_FLOW_IMP','WWV_FLOW_DELETE') order by 1;
