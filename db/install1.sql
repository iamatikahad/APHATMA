set define off verify off feedback on serveroutput on long 1000000
create or replace directory APHARMA_DIR as 'C:\Users\Atik\Videos\APHATMA\db';
declare
  l_clob clob;
  l_bfile bfile;
  l_len number;
  t apex_230200.wwv_flow_t_export_files;
begin
  l_bfile := bfilename('APHARMA_DIR','apharma_base.sql');
  l_len := dbms_lob.getlength(l_bfile);
  dbms_output.put_line('file len '||l_len);
  dbms_lob.createtemporary(l_clob, true);
  declare
    l_line varchar2(4000);
    l_f utl_file.file_type;
    l_cnt pls_integer := 0;
  begin
    l_f := utl_file.fopen('APHARMA_DIR','apharma_base.sql','R',32767);
    begin
      loop
        utl_file.get_line(l_f, l_line);
        l_clob := l_clob || l_line || chr(10);
        l_cnt := l_cnt + 1;
      end loop;
    exception when no_data_found then null;
    end;
    utl_file.fclose(l_f);
    dbms_output.put_line('lines read '||l_cnt||' clob len '||dbms_lob.getlength(l_clob));
  end;
  t := apex_230200.wwv_flow_t_export_files();
  t.extend;
  t(1) := apex_230200.wwv_flow_t_export_file(
    name => 'apharma_base.sql',
    contents => l_clob,
    component_display_name => 'A Pharma ERP',
    component_type => 'APPLICATION',
    component_type_label => 'Application Export',
    component_id => 100);
  apex_230200.wwv_flow_application_install.set_workspace_id(1600983178250910);
  apex_230200.wwv_flow_application_install.set_schema('APHARMA');
  apex_230200.wwv_flow_application_install.set_application_id(100);
  apex_230200.wwv_flow_application_install.set_application_name('A Pharma ERP');
  apex_230200.wwv_flow_application_install.set_application_alias('A_PHARMA');
  apex_230200.wwv_flow_application_install.set_theme_id(42);
  dbms_output.put_line('context set, calling install');
  apex_230200.wwv_flow_application_install.install(t, false);
  dbms_output.put_line('INSTALL DONE');
exception when others then
  dbms_output.put_line('ERR '||sqlcode||' '||sqlerrm);
end;
/
select id, name, owner, alias, security_group_id from apex_230200.wwv_flows where id=100;
exit
