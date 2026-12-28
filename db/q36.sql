set pages 0 lines 200 feedback off heading off
select constraint_name, deferrable, deferred, status from all_constraints where owner='APEX_230200' and constraint_name='WWV_FLOW_NAV_TEMPLATE_FK';
