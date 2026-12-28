set serveroutput on size 100000 define off feedback off verify off
begin
  apex_230200.wwv_flow_application_install.set_offset(314159265358979323);
  apex_230200.wwv_flow_imp.import_begin(
    p_version_yyyy_mm_dd=>'2023.10.31', p_release=>'23.2.0',
    p_default_workspace_id=>1600983178250910,
    p_default_application_id=>100,
    p_default_id_offset=>1447581811918206904,
    p_default_owner=>'APHARMA');
  dbms_output.put_line('id(1590300720203548466)='||apex_230200.wwv_flow_imp.id(1590300720203548466));
  dbms_output.put_line('id(5)='||apex_230200.wwv_flow_imp.id(5));
end;
/
