set pages 0 lines 200 feedback off heading off
select flow_id, security_group_id, count(*) from apex_230200.wwv_flow_lists group by flow_id, security_group_id;
select id, name, security_group_id from apex_230200.wwv_flows where id=100;
