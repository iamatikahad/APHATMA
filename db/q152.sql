set pages 0 lines 300 feedback off heading off long 3000
select search_condition from all_constraints where owner='APEX_230200' and constraint_name='STEP_ITEM_SS_DATA_TYPE_CK';
select data_type, session_state_data_type, display_as, count(*) from apex_230200.wwv_flow_step_items where display_as='NATIVE_DATE_PICKER_APEX' or display_as like '%DATE%' group by data_type, session_state_data_type, display_as;
