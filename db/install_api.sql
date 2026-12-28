set serveroutput on size 1000000 define off feedback off verify off lines 500
set sqlprefix off
declare
  l_bfile  bfile := bfilename('APHARMA_DIR2','apharma_base.sql');
  l_clob   clob;
  l_source apex_230200.wwv_flow_t_export_files;
  l_amt    number;
begin
  dbms_lob.createTemporary(l_clob, true);
  dbms_lob.open(l_bfile, dbms_lob.lob_readonly);
  l_amt := dbms_lob.getlength(l_bfile);
  dbms_lob.loadFromFile(l_clob, l_bfile, l_amt, 1);
  dbms_lob.close(l_bfile);
  dbms_output.put_line('loaded '||dbms_lob.getlength(l_clob)||' chars');

  l_source := apex_230200.wwv_flow_t_export_files(
    apex_230200.wwv_flow_t_export_file(
      name     => 'apharma_base.sql',
      contents => l_clob));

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
  apex_230200.wwv_flow_application_install.generate_offset;
  apex_230200.wwv_flow_application_install.install(l_source, true);
  dbms_output.put_line('INSTALL DONE');
exception when others then
  dbms_output.put_line('INSTALL ERR: '||sqlerrm);
  dbms_output.put_line(dbms_utility.format_error_backtrace);
end;
/
select id, name, owner, alias, security_group_id, theme_id from apex_230200.wwv_flows where id=100;
exit
