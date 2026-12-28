set define off verify off feedback on serveroutput on
begin
  apex_230200.wwv_flow_instance_admin.add_workspace(
    p_workspace_id        => 20,
    p_workspace           => 'APHARMA_WS',
    p_source_identifier   => 'apharma_ws_001',
    p_primary_schema      => 'APHARMA',
    p_additional_schemas  => 'APHARMA',
    p_rm_consumer_group   => null,
    p_cloud_group_name    => null,
    p_cloud_service_name  => null,
    p_host_prefix         => null,
    p_workspace_type      => null);
  dbms_output.put_line('workspace created');
exception when others then
  dbms_output.put_line('ERR '||sqlcode||' '||sqlerrm);
end;
/
select id, display_name, source_identifier from apex_230200.wwv_flow_companies;
exit
