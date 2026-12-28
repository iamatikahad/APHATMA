set define off verify off feedback on serveroutput on
begin
  apex_230200.wwv_flow_cloud_db_services.create_workspace(
    p_workspace_name          => 'APHARMA_WS',
    p_schema_name             => 'APHARMA',
    p_max_size_mb             => null,
    p_initial_size_mb         => null,
    p_install_sample_app      => 'N',
    p_install_sample_ws       => 'N',
    p_install_emp_dept        => 'N',
    p_allow_to_be_purged_yn   => 'N',
    p_rm_consumer_group       => null,
    p_workspace_description   => 'A Pharma ERP workspace',
    p_workspace_type          => null,
    p_use_existing_schema_yn  => 'Y');
  dbms_output.put_line('create_workspace done');
  apex_230200.wwv_flow_cloud_db_services.set_workspace_status(
    p_workspace_name => 'APHARMA_WS', p_workspace_status => 'ASSIGNED');
  dbms_output.put_line('status set');
exception when others then
  dbms_output.put_line('ERR '||sqlcode||' '||sqlerrm);
end;
/
select id, short_name, display_name, first_schema_provisioned, account_status from apex_230200.wwv_flow_companies;
exit
