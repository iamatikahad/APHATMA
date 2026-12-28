set serveroutput on size 100000 define off feedback off verify off
begin
  apex_230200.wwv_flow_application_install.set_offset(314159265358979323);
  dbms_output.put_line('get_offset='||apex_230200.wwv_flow_application_install.get_offset);
  apex_230200.wwv_flow_imp.set_version('20231031');
  dbms_output.put_line('after version id(5)='||apex_230200.wwv_flow_imp.id(5));
end;
/
begin
  apex_230200.wwv_flow_application_install.generate_offset;
  dbms_output.put_line('gen get_offset='||apex_230200.wwv_flow_application_install.get_offset);
  dbms_output.put_line('id(1590300720203548466)='||apex_230200.wwv_flow_imp.id(1590300720203548466));
end;
/
