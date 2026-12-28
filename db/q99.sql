set pages 0 lines 400 feedback off heading off long 100000
select package_name, object_name, argument_name, position
from all_arguments where owner='APEX_230200' and package_name='WWV_FLOW_IMP_PAGE' order by object_name, position;
