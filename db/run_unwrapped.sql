set sqlprefix off
set define off verify off feedback on serveroutput on
begin
  apex_230200.wwv_flow_application_install.set_workspace_id(1600983178250910);
  apex_230200.wwv_flow_application_install.set_schema('APHARMA');
  apex_230200.wwv_flow_application_install.set_application_id(100);
  apex_230200.wwv_flow_application_install.set_application_name('A Pharma ERP');
  apex_230200.wwv_flow_application_install.set_application_alias('A_PHARMA');
  apex_230200.wwv_imp_workspace.set_original_app_values(
    p_original_security_group_id => 12,
    p_original_application_id   => 8842,
    p_original_owner            => 'APEX_230200',
    p_original_id_offset        => 1447581811918206904);
  apex_230200.wwv_flow_application_install.set_offset(5000000000000000000);
end;
/
@apharma_unwrapped.sql
select id, name, owner, alias, security_group_id, theme_id from apex_230200.wwv_flows where id=100;
exit
