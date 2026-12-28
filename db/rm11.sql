set sqlprefix off define off
begin
  apex_230200.wwv_flow.g_flow_id := 100;
  apex_230200.wwv_flow_security.g_security_group_id := 1600983178250910;
  apex_230200.wwv_flow_imp.set_version('2023.10.31','23.2.0');
end;
/
begin
  apex_230200.wwv_flow_imp_page.remove_page(100, 11);
end;
/
commit;
select id,name from apex_230200.wwv_flow_steps where flow_id=100;
