set serveroutput on define off feedback off verify off
begin
  apex_230200.wwv_flow_application_install.set_offset(314159265358979323);
  apex_230200.wwv_flow_application_install.set_application_id(100);
  dbms_output.put_line('id(5)='||apex_230200.wwv_flow_imp.id(5));
  apex_230200.wwv_flow_application_install.set_offset(null);
  dbms_output.put_line('id(5)null='||apex_230200.wwv_flow_imp.id(5));
end;
/
