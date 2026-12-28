set sqlprefix off
set define off verify off feedback on serveroutput on
begin
  apex_230200.wwv_flow_application_install.set_workspace_id(1600983178250910);
  apex_230200.wwv_flow_application_install.set_schema('APHARMA');
  apex_230200.wwv_flow_application_install.set_application_id(100);
  apex_230200.wwv_flow_application_install.set_application_name('A Pharma ERP');
  apex_230200.wwv_flow_application_install.set_application_alias('A_PHARMA');
  apex_230200.wwv_imp_workspace.set_original_app_values(12,8842,'APEX_230200',1447581811918206904);
  apex_230200.wwv_flow_application_install.generate_offset;
end;
/
