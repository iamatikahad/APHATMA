set define off verify off feedback on serveroutput on
begin
  apex_230200.wwv_flow.g_flow_id := 8842;
  apex_230200.wwv_flow_application_install.set_workspace_id(1601033723250910);
  apex_230200.wwv_flow_application_install.set_schema('APHARMA');
  apex_230200.wwv_flow_application_install.set_application_id(100);
  apex_230200.wwv_flow_application_install.set_application_name('TEST APP');
  apex_230200.wwv_flow_application_install.set_application_alias('TESTAPP');
  apex_230200.wwv_flow_imp.import_begin('2023.10.31','23.2.0',1601033723250910,100,1447581811918206904,'APHARMA');
end;
/
begin
wwv_imp_workspace.create_flow(
 p_id=>wwv_flow.g_flow_id
,p_owner=>'APHARMA'
,p_name=>'TEST APP'
,p_alias=>'TESTAPP'
,p_page_view_logging=>'YES'
,p_flow_language=>'en'
,p_flow_language_derived_from=>'FLOW_PRIMARY_LANGUAGE'
,p_flow_version=>'23.2.0'
,p_flow_status=>'AVAILABLE'
,p_exact_substitutions_only=>'Y'
,p_browser_cache=>'N'
,p_browser_frame=>'S'
,p_rejoin_existing_sessions=>'P'
,p_file_storage=>'DB'
,p_is_pwa=>'N'
);
end;
/
begin
wwv_flow_imp.import_end(p_auto_install_sup_obj => false);
commit;
end;
/
select id, name, owner, security_group_id from apex_230200.wwv_flows where name='TEST APP';
exit
