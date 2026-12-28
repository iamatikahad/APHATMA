set define off verify off feedback on serveroutput on
begin
  apex_230200.wwv_flow_instance_admin.add_workspace(
    p_workspace_id        => 20,
    p_workspace           => 'APHARMA_WS',
    p_source_identifier   => 'apharma_ws');
  dbms_output.put_line('workspace created');
exception when others then
  dbms_output.put_line('ERR '||sqlcode||' '||sqlerrm);
end;
/
select id, display_name from apex_230200.wwv_flow_companies;
exit
