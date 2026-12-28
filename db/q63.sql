set pages 0 lines 200 feedback off heading off
select id, name, owner, alias, security_group_id, theme_id, build_status from apex_230200.wwv_flows where id=100;
select count(*) pages from apex_230200.wwv_flow_pages where flow_id=100;
