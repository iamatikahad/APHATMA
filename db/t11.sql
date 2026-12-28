set serveroutput on size 100000 define off feedback off verify off
begin
  apex_230200.wwv_flow_imp.set_version('20231031');
  apex_230200.wwv_flow_application_install.set_offset(314159265358979323);
  apex_230200.wwv_flow_application_install.set_application_id(100);
  apex_230200.wwv_imp_workspace.set_original_app_values(12, 8842, 'APEX_230200', 1447581811918206904);
  dbms_output.put_line('id(1590300720203548466)='||apex_230200.wwv_flow_imp.id(1590300720203548466));
  dbms_output.put_line('id(5)='||apex_230200.wwv_flow_imp.id(5));
end;
/
