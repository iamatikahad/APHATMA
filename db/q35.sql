set pages 0 lines 200 feedback off heading off
select c.table_name, c.constraint_name, c.r_constraint_name,
 (select table_name from all_constraints where owner=c.owner and constraint_name=c.r_constraint_name) parent_table
from all_constraints c where owner='APEX_230200' and constraint_name='WWV_FLOW_NAV_TEMPLATE_FK';
