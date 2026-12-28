set pages 0 lines 300 feedback off heading off
select display_as, count(*) c from apex_230200.wwv_flow_step_items group by display_as order by 2 desc;
select source_type, count(*) c from apex_230200.wwv_flow_step_items group by source_type order by 2 desc;
