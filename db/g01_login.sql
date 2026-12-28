set serveroutput on size 100000 define off feedback off verify off sqlprefix off pages 0 lines 400
begin
  apex_230200.wwv_flow.g_flow_id := 100;
  apex_230200.wwv_flow_security.g_security_group_id := 1600983178250910;
  apex_230200.wwv_flow_imp.set_version('2023.10.31','23.2.0');
end;
/
prompt PAGE 1 LOGIN
begin
wwv_flow_imp_page.create_page(
 p_id=>1
,p_name=>'Login'
,p_alias=>'LOGIN'
,p_step_title=>'A Pharma ERP'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_page_is_public_y_n=>'Y'
,p_protection_level=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>910001
,p_plug_name=>'Login Card'
,p_plug_display_sequence=>10
,p_plug_display_point=>'BODY'
,p_plug_template=>7071277712695139743
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_item(
 p_id=>910002
,p_name=>'P_USERNAME'
,p_item_sequence=>10
,p_item_plug_id=>910001
,p_prompt=>'Username'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>30
,p_field_template=>'7525313812251712801'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>910003
,p_name=>'P_PASSWORD'
,p_item_sequence=>20
,p_item_plug_id=>910001
,p_prompt=>'Password'
,p_is_required=>true
,p_display_as=>'NATIVE_PASSWORD'
,p_field_template=>'7525313812251712801'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>910004
,p_name=>'P_LOGIN_ERROR'
,p_item_sequence=>30
,p_item_plug_id=>910001
,p_prompt=>'P_LOGIN_ERROR'
,p_display_as=>'NATIVE_DISPLAY_ONLY'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_process(
 p_id=>910005
,p_process_sequence=>10
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Authenticate'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2('declare','  l_uid number;','begin','  l_uid := apharma.pkg_security.authenticate(:P_USERNAME,:P_PASSWORD);','  if l_uid is null then','    :P_LOGIN_ERROR := apharma.pkg_security.last_error;','    return;','  end if;','  apex_util.set_session_state(''APHARMA_UID'', l_uid);','  apex_util.set_session_state(''APHARMA_USER'', :P_USERNAME);','  apex_util.redirect_url(''f?p=&APP_ID.:2:&SESSION.'');','exception when others then','  :P_LOGIN_ERROR := sqlerrm;','end;'))
,p_process_clob_language=>'PLSQL'
);
wwv_flow_imp_page.create_page_button(
 p_id=>910006
,p_button_sequence=>10
,p_button_plug_id=>910001
,p_button_name=>'LOGIN'
,p_button_static_id=>'LOGIN'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Sign In'
);
end;
/
commit;
exit
