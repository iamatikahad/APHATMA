set pages 0 lines 400 feedback off heading off long 100000
select object_name, listagg(argument_name,',') within group (order by position) args
from all_arguments where owner='APEX_230200' and package_name='WWV_FLOW_IMP_PAGE'
and object_name in ('CREATE_PAGE','CREATE_PAGE_PLUG','CREATE_PAGE_ITEM','CREATE_PAGE_PROCESS','CREATE_PAGE_BUTTON','CREATE_PAGE_BRANCH','CREATE_PAGE_VALIDATION','CREATE_PAGE_COMPUTATION','CREATE_PAGE_DA_EVENT','CREATE_PAGE_DA_ACTION','CREATE_PAGE_GROUP')
group by object_name order by object_name;
