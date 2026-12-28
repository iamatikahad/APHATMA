set pages 0 lines 200 feedback off heading off
select search_condition from all_constraints where owner='APEX_230200' and constraint_name='WWV_FLOW_VALID_FBUTTON_ACTION';
select distinct button_action from apex_230200.wwv_flow_buttons;
