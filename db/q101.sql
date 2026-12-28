set pages 0 lines 400 feedback off heading off
select object_name, argument_name, position from all_arguments
where owner='APEX_230200' and package_name='WWV_FLOW_IMP_PAGE'
and object_name in ('CREATE_PAGE','CREATE_PAGE_PLUG','CREATE_PAGE_ITEM')
order by object_name, position;
