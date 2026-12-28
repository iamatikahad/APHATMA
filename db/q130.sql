set pages 0 lines 400 feedback off heading off
select object_name, argument_name, position from all_arguments
where owner='APEX_230200' and package_name='WWV_FLOW_IMP_SHARED'
and object_name in ('CREATE_LIST','CREATE_LIST_ENTRY','CREATE_NAVIGATION_LIST','CREATE_LIST_TEMPLATE')
order by object_name, position;
