set pages 0 lines 300 feedback off heading off
select id, name, flow_step_id from apex_230200.wwv_flow_step_items where flow_id=100 and (name in ('P_STATUS','P_PHONE','P_REC_ID','P_BRANCH_ID','P_ID') or flow_step_id=0) order by flow_step_id, name;
