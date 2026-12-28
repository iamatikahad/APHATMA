set serveroutput on size 100000 define off feedback off verify off sqlprefix off pages 0 lines 400
begin
  apex_230200.wwv_flow.g_flow_id := 100;
  apex_230200.wwv_flow_security.g_security_group_id := 1600983178250910;
  apex_230200.wwv_flow_imp.set_version('2023.10.31','23.2.0');
end;
/
prompt PAGE 11 ORG-BRANCH
begin
wwv_flow_imp_page.create_page(
 p_id=>11
,p_name=>'Branches'
,p_alias=>'ORG-BRANCH'
,p_step_title=>'Branches'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_protection_level=>'C'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911216
,p_plug_name=>'Select Record'
,p_plug_display_sequence=>5
,p_plug_display_point=>'BODY'
,p_plug_template=>6568547778806319863
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911220
,p_plug_name=>'Details'
,p_plug_display_sequence=>10
,p_plug_display_point=>'BODY'
,p_plug_template=>9070912133526059312
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911234
,p_plug_name=>'All Records'
,p_plug_display_sequence=>20
,p_plug_display_point=>'BODY'
,p_plug_template=>7099079838218790610
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_SQL_REPORT'
,p_plug_source=>'select BRANCH_ID, BRANCH_CODE, BRANCH_NAME, ADDRESS, PHONE, EMAIL, IS_HEAD, STATUS from org_branch  order by BRANCH_NAME'
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911217
,p_name=>'P11_REC_ID'
,p_item_sequence=>10
,p_item_plug_id=>911216
,p_prompt=>'Record'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select BRANCH_NAME d, BRANCH_ID r from org_branch  order by BRANCH_NAME'
,p_cSize=>40
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911221
,p_name=>'P11_BRANCH_ID'
,p_item_sequence=>10
,p_item_plug_id=>911220
,p_prompt=>'Branch ID'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911222
,p_name=>'P11_BRANCH_CODE'
,p_item_sequence=>20
,p_item_plug_id=>911220
,p_prompt=>'Code'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>20
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911223
,p_name=>'P11_BRANCH_NAME'
,p_item_sequence=>30
,p_item_plug_id=>911220
,p_prompt=>'Branch Name'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>200
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911224
,p_name=>'P11_ADDRESS'
,p_item_sequence=>40
,p_item_plug_id=>911220
,p_prompt=>'Address'
,p_display_as=>'NATIVE_TEXTAREA'
,p_cSize=>50
,p_cMaxlength=>1000
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911225
,p_name=>'P11_PHONE'
,p_item_sequence=>50
,p_item_plug_id=>911220
,p_prompt=>'Phone'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911226
,p_name=>'P11_EMAIL'
,p_item_sequence=>60
,p_item_plug_id=>911220
,p_prompt=>'Email'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>200
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911227
,p_name=>'P11_IS_HEAD'
,p_item_sequence=>70
,p_item_plug_id=>911220
,p_prompt=>'Head Office'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select ''Y'',''Yes'' from dual union all select ''N'',''No'' from dual'
,p_cSize=>10
,p_cMaxlength=>4000
,p_data_type=>'VARCHAR2'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911228
,p_name=>'P11_STATUS'
,p_item_sequence=>80
,p_item_plug_id=>911220
,p_prompt=>'Status'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select ''A'',''Active'' from dual union all select ''I'',''Inactive'' from dual'
,p_cSize=>35
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911229
,p_process_sequence=>5
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Load Row'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'  v_rec org_branch%rowtype;',
'begin',
'  if :P11_REC_ID is not null then',
'    select * into v_rec from org_branch where BRANCH_ID = :P11_REC_ID;',
'     :P11_BRANCH_CODE := v_rec.BRANCH_CODE; :P11_BRANCH_NAME := v_rec.BRANCH_NAME; :P11_ADDRESS := v_rec.ADDRESS; :P11_PHONE := v_rec.PHONE; :P11_EMAIL := v_rec.EMAIL; :P11_IS_HEAD := v_rec.IS_HEAD; :P11_STATUS := v_rec.STATUS;',
'  end if;',
'exception when no_data_found then null; end;'))
,p_process_clob_language=>'PLSQL'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911231
,p_process_sequence=>20
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Save'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  if :P11_REC_ID is null then',
'    insert into org_branch (BRANCH_ID, BRANCH_CODE, BRANCH_NAME, ADDRESS, PHONE, EMAIL, IS_HEAD, STATUS) values (:P11_BRANCH_ID, :P11_BRANCH_CODE, :P11_BRANCH_NAME, :P11_ADDRESS, :P11_PHONE, :P11_EMAIL, :P11_IS_HEAD, :P11_STATUS);',
'  else',
'    update org_branch set BRANCH_CODE = :P11_BRANCH_CODE, BRANCH_NAME = :P11_BRANCH_NAME, ADDRESS = :P11_ADDRESS, PHONE = :P11_PHONE, EMAIL = :P11_EMAIL, IS_HEAD = :P11_IS_HEAD, STATUS = :P11_STATUS where BRANCH_ID = :P11_REC_ID;',
'  end if;',
'  apex_util.redirect_url(''f?p=&APP_ID.:11:&SESSION.'');',
'exception when others then',
'  apex_error.add_error(:P11_REC_ID, sqlerrm); raise;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911230
);
wwv_flow_imp_page.create_page_process(
 p_id=>911233
,p_process_sequence=>30
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Delete'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  delete from org_branch where BRANCH_ID = :P11_REC_ID;',
'  apex_util.redirect_url(''f?p=&APP_ID.:11:&SESSION.::P11_REC_ID:'');',
'exception when others then',
'  if sqlcode = -2292 then',
'    apex_error.add_error(:P11_REC_ID,''Record is referenced by other data and cannot be deleted.'');',
'  else raise; end if;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911232
);
wwv_flow_imp_page.create_page_button(
 p_id=>911218
,p_button_sequence=>20
,p_button_plug_id=>911216
,p_button_name=>'LOAD'
,p_button_static_id=>'LOAD'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Load'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911219
,p_button_sequence=>30
,p_button_plug_id=>911216
,p_button_name=>'NEW'
,p_button_static_id=>'NEW'
,p_button_action=>'RESET'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'New'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911230
,p_button_sequence=>10
,p_button_plug_id=>911220
,p_button_name=>'SAVE'
,p_button_static_id=>'SAVE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Save'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911232
,p_button_sequence=>30
,p_button_plug_id=>911220
,p_button_name=>'DELETE'
,p_button_static_id=>'DELETE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>7347660919680321258
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Delete'
,p_button_position=>'NEXT'
);
end;
/
prompt PAGE 13 ORG-WAREHOUSE
begin
wwv_flow_imp_page.create_page(
 p_id=>13
,p_name=>'Warehouses'
,p_alias=>'ORG-WAREHOUSE'
,p_step_title=>'Warehouses'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_protection_level=>'C'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911235
,p_plug_name=>'Select Record'
,p_plug_display_sequence=>5
,p_plug_display_point=>'BODY'
,p_plug_template=>6568547778806319863
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911239
,p_plug_name=>'Details'
,p_plug_display_sequence=>10
,p_plug_display_point=>'BODY'
,p_plug_template=>9070912133526059312
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911251
,p_plug_name=>'All Records'
,p_plug_display_sequence=>20
,p_plug_display_point=>'BODY'
,p_plug_template=>7099079838218790610
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_SQL_REPORT'
,p_plug_source=>'select WAREHOUSE_ID, BRANCH_ID, WAREHOUSE_CODE, WAREHOUSE_NAME, IS_DEFAULT, STATUS from org_warehouse  order by WAREHOUSE_NAME'
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911236
,p_name=>'P13_REC_ID'
,p_item_sequence=>10
,p_item_plug_id=>911235
,p_prompt=>'Record'
,p_display_as=>'NATIVE_POPUP_LOV'
,p_lov=>'select BRANCH_ID d, WAREHOUSE_ID r from org_warehouse  order by BRANCH_ID'
,p_cSize=>40
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911240
,p_name=>'P13_WAREHOUSE_ID'
,p_item_sequence=>10
,p_item_plug_id=>911239
,p_prompt=>'Warehouse ID'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911241
,p_name=>'P13_BRANCH_ID'
,p_item_sequence=>20
,p_item_plug_id=>911239
,p_prompt=>'Branch'
,p_is_required=>true
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select branch_name, branch_id from org_branch order by branch_name'
,p_cSize=>35
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911242
,p_name=>'P13_WAREHOUSE_CODE'
,p_item_sequence=>30
,p_item_plug_id=>911239
,p_prompt=>'Code'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>20
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911243
,p_name=>'P13_WAREHOUSE_NAME'
,p_item_sequence=>40
,p_item_plug_id=>911239
,p_prompt=>'Name'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>200
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911244
,p_name=>'P13_IS_DEFAULT'
,p_item_sequence=>50
,p_item_plug_id=>911239
,p_prompt=>'Default'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select ''Y'',''Yes'' from dual union all select ''N'',''No'' from dual'
,p_cSize=>10
,p_cMaxlength=>4000
,p_data_type=>'VARCHAR2'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911245
,p_name=>'P13_STATUS'
,p_item_sequence=>60
,p_item_plug_id=>911239
,p_prompt=>'Status'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select ''A'',''Active'' from dual union all select ''I'',''Inactive'' from dual'
,p_cSize=>35
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911246
,p_process_sequence=>5
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Load Row'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'  v_rec org_warehouse%rowtype;',
'begin',
'  if :P13_REC_ID is not null then',
'    select * into v_rec from org_warehouse where WAREHOUSE_ID = :P13_REC_ID;',
'     :P13_BRANCH_ID := v_rec.BRANCH_ID; :P13_WAREHOUSE_CODE := v_rec.WAREHOUSE_CODE; :P13_WAREHOUSE_NAME := v_rec.WAREHOUSE_NAME; :P13_IS_DEFAULT := v_rec.IS_DEFAULT; :P13_STATUS := v_rec.STATUS;',
'  end if;',
'exception when no_data_found then null; end;'))
,p_process_clob_language=>'PLSQL'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911248
,p_process_sequence=>20
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Save'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  if :P13_REC_ID is null then',
'    insert into org_warehouse (WAREHOUSE_ID, BRANCH_ID, WAREHOUSE_CODE, WAREHOUSE_NAME, IS_DEFAULT, STATUS) values (:P13_WAREHOUSE_ID, :P13_BRANCH_ID, :P13_WAREHOUSE_CODE, :P13_WAREHOUSE_NAME, :P13_IS_DEFAULT, :P13_STATUS);',
'  else',
'    update org_warehouse set BRANCH_ID = :P13_BRANCH_ID, WAREHOUSE_CODE = :P13_WAREHOUSE_CODE, WAREHOUSE_NAME = :P13_WAREHOUSE_NAME, IS_DEFAULT = :P13_IS_DEFAULT, STATUS = :P13_STATUS where WAREHOUSE_ID = :P13_REC_ID;',
'  end if;',
'  apex_util.redirect_url(''f?p=&APP_ID.:13:&SESSION.'');',
'exception when others then',
'  apex_error.add_error(:P13_REC_ID, sqlerrm); raise;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911247
);
wwv_flow_imp_page.create_page_process(
 p_id=>911250
,p_process_sequence=>30
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Delete'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  delete from org_warehouse where WAREHOUSE_ID = :P13_REC_ID;',
'  apex_util.redirect_url(''f?p=&APP_ID.:13:&SESSION.::P13_REC_ID:'');',
'exception when others then',
'  if sqlcode = -2292 then',
'    apex_error.add_error(:P13_REC_ID,''Record is referenced by other data and cannot be deleted.'');',
'  else raise; end if;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911249
);
wwv_flow_imp_page.create_page_button(
 p_id=>911237
,p_button_sequence=>20
,p_button_plug_id=>911235
,p_button_name=>'LOAD'
,p_button_static_id=>'LOAD'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Load'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911238
,p_button_sequence=>30
,p_button_plug_id=>911235
,p_button_name=>'NEW'
,p_button_static_id=>'NEW'
,p_button_action=>'RESET'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'New'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911247
,p_button_sequence=>10
,p_button_plug_id=>911239
,p_button_name=>'SAVE'
,p_button_static_id=>'SAVE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Save'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911249
,p_button_sequence=>30
,p_button_plug_id=>911239
,p_button_name=>'DELETE'
,p_button_static_id=>'DELETE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>7347660919680321258
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Delete'
,p_button_position=>'NEXT'
);
end;
/
prompt PAGE 20 MED-MEDICINE
begin
wwv_flow_imp_page.create_page(
 p_id=>20
,p_name=>'Medicines'
,p_alias=>'MED-MEDICINE'
,p_step_title=>'Medicines'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_protection_level=>'C'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911252
,p_plug_name=>'Select Record'
,p_plug_display_sequence=>5
,p_plug_display_point=>'BODY'
,p_plug_template=>6568547778806319863
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911256
,p_plug_name=>'Details'
,p_plug_display_sequence=>10
,p_plug_display_point=>'BODY'
,p_plug_template=>9070912133526059312
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911277
,p_plug_name=>'All Records'
,p_plug_display_sequence=>20
,p_plug_display_point=>'BODY'
,p_plug_template=>7099079838218790610
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_SQL_REPORT'
,p_plug_source=>'select MED_ID, MED_CODE, BARCODE, MED_NAME, GENERIC_NAME, MANUFACTURER_ID, CATEGORY_ID, STRENGTH, DOSAGE_FORM_ID, UNIT_ID, PURCHASE_PRICE, SALE_PRICE, REORDER_LEVEL, DESCRIPTION, STATUS from med_mst  order by MED_NAME'
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911253
,p_name=>'P20_REC_ID'
,p_item_sequence=>10
,p_item_plug_id=>911252
,p_prompt=>'Record'
,p_display_as=>'NATIVE_POPUP_LOV'
,p_lov=>'select MED_NAME d, MED_ID r from med_mst  order by MED_NAME'
,p_cSize=>40
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911257
,p_name=>'P20_MED_ID'
,p_item_sequence=>10
,p_item_plug_id=>911256
,p_prompt=>'ID'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911258
,p_name=>'P20_MED_CODE'
,p_item_sequence=>20
,p_item_plug_id=>911256
,p_prompt=>'Code'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911259
,p_name=>'P20_BARCODE'
,p_item_sequence=>30
,p_item_plug_id=>911256
,p_prompt=>'Barcode'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>100
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911260
,p_name=>'P20_MED_NAME'
,p_item_sequence=>40
,p_item_plug_id=>911256
,p_prompt=>'Medicine Name'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>300
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911261
,p_name=>'P20_GENERIC_NAME'
,p_item_sequence=>50
,p_item_plug_id=>911256
,p_prompt=>'Generic Name'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>300
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911262
,p_name=>'P20_MANUFACTURER_ID'
,p_item_sequence=>60
,p_item_plug_id=>911256
,p_prompt=>'Manufacturer'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select manufacturer_name, manufacturer_id from med_manufacturer order by manufacturer_name'
,p_cSize=>35
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911263
,p_name=>'P20_CATEGORY_ID'
,p_item_sequence=>70
,p_item_plug_id=>911256
,p_prompt=>'Category'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select category_name, category_id from med_category order by category_name'
,p_cSize=>35
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911264
,p_name=>'P20_STRENGTH'
,p_item_sequence=>80
,p_item_plug_id=>911256
,p_prompt=>'Strength'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>100
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911265
,p_name=>'P20_DOSAGE_FORM_ID'
,p_item_sequence=>90
,p_item_plug_id=>911256
,p_prompt=>'Dosage Form'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select dosage_form, dosage_form_id from med_dosage_form order by dosage_form'
,p_cSize=>35
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911266
,p_name=>'P20_UNIT_ID'
,p_item_sequence=>100
,p_item_plug_id=>911256
,p_prompt=>'Unit'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select unit_name, unit_id from med_unit order by unit_name'
,p_cSize=>35
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911267
,p_name=>'P20_PURCHASE_PRICE'
,p_item_sequence=>110
,p_item_plug_id=>911256
,p_prompt=>'Purchase Price'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911268
,p_name=>'P20_SALE_PRICE'
,p_item_sequence=>120
,p_item_plug_id=>911256
,p_prompt=>'Sale Price'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911269
,p_name=>'P20_REORDER_LEVEL'
,p_item_sequence=>130
,p_item_plug_id=>911256
,p_prompt=>'Reorder Level'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911270
,p_name=>'P20_DESCRIPTION'
,p_item_sequence=>140
,p_item_plug_id=>911256
,p_prompt=>'Description'
,p_display_as=>'NATIVE_TEXTAREA'
,p_cSize=>50
,p_cMaxlength=>2000
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911271
,p_name=>'P20_STATUS'
,p_item_sequence=>150
,p_item_plug_id=>911256
,p_prompt=>'Status'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select ''A'',''Active'' from dual union all select ''I'',''Inactive'' from dual'
,p_cSize=>35
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911272
,p_process_sequence=>5
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Load Row'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'  v_rec med_mst%rowtype;',
'begin',
'  if :P20_REC_ID is not null then',
'    select * into v_rec from med_mst where MED_ID = :P20_REC_ID;',
'     :P20_MED_CODE := v_rec.MED_CODE; :P20_BARCODE := v_rec.BARCODE; :P20_MED_NAME := v_rec.MED_NAME; :P20_GENERIC_NAME := v_rec.GENERIC_NAME; :P20_MANUFACTURER_ID := v_rec.MANUFACTURER_ID; :P20_CATEGORY_ID := v_rec.CATEGORY_ID; :P20_STRENGTH := v_rec.STRENGTH; :P20_DOSAGE_FORM_ID := v_rec.DOSAGE_FORM_ID; :P20_UNIT_ID := v_rec.UNIT_ID; :P20_PURCHASE_PRICE := v_rec.PURCHASE_PRICE; :P20_SALE_PRICE := v_rec.SALE_PRICE; :P20_REORDER_LEVEL := v_rec.REORDER_LEVEL; :P20_DESCRIPTION := v_rec.DESCRIPTION; :P20_STATUS := v_rec.STATUS;',
'  end if;',
'exception when no_data_found then null; end;'))
,p_process_clob_language=>'PLSQL'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911274
,p_process_sequence=>20
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Save'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  if :P20_REC_ID is null then',
'    insert into med_mst (MED_ID, MED_CODE, BARCODE, MED_NAME, GENERIC_NAME, MANUFACTURER_ID, CATEGORY_ID, STRENGTH, DOSAGE_FORM_ID, UNIT_ID, PURCHASE_PRICE, SALE_PRICE, REORDER_LEVEL, DESCRIPTION, STATUS) values (:P20_MED_ID, :P20_MED_CODE, :P20_BARCODE, :P20_MED_NAME, :P20_GENERIC_NAME, :P20_MANUFACTURER_ID, :P20_CATEGORY_ID, :P20_STRENGTH, :P20_DOSAGE_FORM_ID, :P20_UNIT_ID, :P20_PURCHASE_PRICE, :P20_SALE_PRICE, :P20_REORDER_LEVEL, :P20_DESCRIPTION, :P20_STATUS);',
'  else',
'    update med_mst set MED_CODE = :P20_MED_CODE, BARCODE = :P20_BARCODE, MED_NAME = :P20_MED_NAME, GENERIC_NAME = :P20_GENERIC_NAME, MANUFACTURER_ID = :P20_MANUFACTURER_ID, CATEGORY_ID = :P20_CATEGORY_ID, STRENGTH = :P20_STRENGTH, DOSAGE_FORM_ID = :P20_DOSAGE_FORM_ID, UNIT_ID = :P20_UNIT_ID, PURCHASE_PRICE = :P20_PURCHASE_PRICE, SALE_PRICE = :P20_SALE_PRICE, REORDER_LEVEL = :P20_REORDER_LEVEL, DESCRIPTION = :P20_DESCRIPTION, STATUS = :P20_STATUS where MED_ID = :P20_REC_ID;',
'  end if;',
'  apex_util.redirect_url(''f?p=&APP_ID.:20:&SESSION.'');',
'exception when others then',
'  apex_error.add_error(:P20_REC_ID, sqlerrm); raise;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911273
);
wwv_flow_imp_page.create_page_process(
 p_id=>911276
,p_process_sequence=>30
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Delete'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  delete from med_mst where MED_ID = :P20_REC_ID;',
'  apex_util.redirect_url(''f?p=&APP_ID.:20:&SESSION.::P20_REC_ID:'');',
'exception when others then',
'  if sqlcode = -2292 then',
'    apex_error.add_error(:P20_REC_ID,''Record is referenced by other data and cannot be deleted.'');',
'  else raise; end if;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911275
);
wwv_flow_imp_page.create_page_button(
 p_id=>911254
,p_button_sequence=>20
,p_button_plug_id=>911252
,p_button_name=>'LOAD'
,p_button_static_id=>'LOAD'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Load'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911255
,p_button_sequence=>30
,p_button_plug_id=>911252
,p_button_name=>'NEW'
,p_button_static_id=>'NEW'
,p_button_action=>'RESET'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'New'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911273
,p_button_sequence=>10
,p_button_plug_id=>911256
,p_button_name=>'SAVE'
,p_button_static_id=>'SAVE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Save'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911275
,p_button_sequence=>30
,p_button_plug_id=>911256
,p_button_name=>'DELETE'
,p_button_static_id=>'DELETE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>7347660919680321258
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Delete'
,p_button_position=>'NEXT'
);
end;
/
prompt PAGE 22 MED-MANUFACTURER
begin
wwv_flow_imp_page.create_page(
 p_id=>22
,p_name=>'Manufacturers'
,p_alias=>'MED-MANUFACTURER'
,p_step_title=>'Manufacturers'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_protection_level=>'C'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911278
,p_plug_name=>'Select Record'
,p_plug_display_sequence=>5
,p_plug_display_point=>'BODY'
,p_plug_template=>6568547778806319863
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911282
,p_plug_name=>'Details'
,p_plug_display_sequence=>10
,p_plug_display_point=>'BODY'
,p_plug_template=>9070912133526059312
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911295
,p_plug_name=>'All Records'
,p_plug_display_sequence=>20
,p_plug_display_point=>'BODY'
,p_plug_template=>7099079838218790610
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_SQL_REPORT'
,p_plug_source=>'select MANUFACTURER_ID, MANUFACTURER_NAME, CONTACT_PERSON, PHONE, EMAIL, ADDRESS, STATUS from med_manufacturer  order by MANUFACTURER_NAME'
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911279
,p_name=>'P22_REC_ID'
,p_item_sequence=>10
,p_item_plug_id=>911278
,p_prompt=>'Record'
,p_display_as=>'NATIVE_POPUP_LOV'
,p_lov=>'select MANUFACTURER_NAME d, MANUFACTURER_ID r from med_manufacturer  order by MANUFACTURER_NAME'
,p_cSize=>40
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911283
,p_name=>'P22_MANUFACTURER_ID'
,p_item_sequence=>10
,p_item_plug_id=>911282
,p_prompt=>'ID'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911284
,p_name=>'P22_MANUFACTURER_NAME'
,p_item_sequence=>20
,p_item_plug_id=>911282
,p_prompt=>'Name'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>300
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911285
,p_name=>'P22_CONTACT_PERSON'
,p_item_sequence=>30
,p_item_plug_id=>911282
,p_prompt=>'Contact Person'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>200
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911286
,p_name=>'P22_PHONE'
,p_item_sequence=>40
,p_item_plug_id=>911282
,p_prompt=>'Phone'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911287
,p_name=>'P22_EMAIL'
,p_item_sequence=>50
,p_item_plug_id=>911282
,p_prompt=>'Email'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>200
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911288
,p_name=>'P22_ADDRESS'
,p_item_sequence=>60
,p_item_plug_id=>911282
,p_prompt=>'Address'
,p_display_as=>'NATIVE_TEXTAREA'
,p_cSize=>50
,p_cMaxlength=>1000
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911289
,p_name=>'P22_STATUS'
,p_item_sequence=>70
,p_item_plug_id=>911282
,p_prompt=>'Status'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select ''A'',''Active'' from dual union all select ''I'',''Inactive'' from dual'
,p_cSize=>35
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911290
,p_process_sequence=>5
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Load Row'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'  v_rec med_manufacturer%rowtype;',
'begin',
'  if :P22_REC_ID is not null then',
'    select * into v_rec from med_manufacturer where MANUFACTURER_ID = :P22_REC_ID;',
'     :P22_MANUFACTURER_NAME := v_rec.MANUFACTURER_NAME; :P22_CONTACT_PERSON := v_rec.CONTACT_PERSON; :P22_PHONE := v_rec.PHONE; :P22_EMAIL := v_rec.EMAIL; :P22_ADDRESS := v_rec.ADDRESS; :P22_STATUS := v_rec.STATUS;',
'  end if;',
'exception when no_data_found then null; end;'))
,p_process_clob_language=>'PLSQL'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911292
,p_process_sequence=>20
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Save'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  if :P22_REC_ID is null then',
'    insert into med_manufacturer (MANUFACTURER_ID, MANUFACTURER_NAME, CONTACT_PERSON, PHONE, EMAIL, ADDRESS, STATUS) values (:P22_MANUFACTURER_ID, :P22_MANUFACTURER_NAME, :P22_CONTACT_PERSON, :P22_PHONE, :P22_EMAIL, :P22_ADDRESS, :P22_STATUS);',
'  else',
'    update med_manufacturer set MANUFACTURER_NAME = :P22_MANUFACTURER_NAME, CONTACT_PERSON = :P22_CONTACT_PERSON, PHONE = :P22_PHONE, EMAIL = :P22_EMAIL, ADDRESS = :P22_ADDRESS, STATUS = :P22_STATUS where MANUFACTURER_ID = :P22_REC_ID;',
'  end if;',
'  apex_util.redirect_url(''f?p=&APP_ID.:22:&SESSION.'');',
'exception when others then',
'  apex_error.add_error(:P22_REC_ID, sqlerrm); raise;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911291
);
wwv_flow_imp_page.create_page_process(
 p_id=>911294
,p_process_sequence=>30
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Delete'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  delete from med_manufacturer where MANUFACTURER_ID = :P22_REC_ID;',
'  apex_util.redirect_url(''f?p=&APP_ID.:22:&SESSION.::P22_REC_ID:'');',
'exception when others then',
'  if sqlcode = -2292 then',
'    apex_error.add_error(:P22_REC_ID,''Record is referenced by other data and cannot be deleted.'');',
'  else raise; end if;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911293
);
wwv_flow_imp_page.create_page_button(
 p_id=>911280
,p_button_sequence=>20
,p_button_plug_id=>911278
,p_button_name=>'LOAD'
,p_button_static_id=>'LOAD'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Load'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911281
,p_button_sequence=>30
,p_button_plug_id=>911278
,p_button_name=>'NEW'
,p_button_static_id=>'NEW'
,p_button_action=>'RESET'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'New'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911291
,p_button_sequence=>10
,p_button_plug_id=>911282
,p_button_name=>'SAVE'
,p_button_static_id=>'SAVE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Save'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911293
,p_button_sequence=>30
,p_button_plug_id=>911282
,p_button_name=>'DELETE'
,p_button_static_id=>'DELETE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>7347660919680321258
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Delete'
,p_button_position=>'NEXT'
);
end;
/
prompt PAGE 24 MED-CATEGORY
begin
wwv_flow_imp_page.create_page(
 p_id=>24
,p_name=>'Categories'
,p_alias=>'MED-CATEGORY'
,p_step_title=>'Categories'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_protection_level=>'C'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911296
,p_plug_name=>'Select Record'
,p_plug_display_sequence=>5
,p_plug_display_point=>'BODY'
,p_plug_template=>6568547778806319863
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911300
,p_plug_name=>'Details'
,p_plug_display_sequence=>10
,p_plug_display_point=>'BODY'
,p_plug_template=>9070912133526059312
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911310
,p_plug_name=>'All Records'
,p_plug_display_sequence=>20
,p_plug_display_point=>'BODY'
,p_plug_template=>7099079838218790610
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_SQL_REPORT'
,p_plug_source=>'select CATEGORY_ID, CATEGORY_NAME, DESCRIPTION, STATUS from med_category  order by CATEGORY_NAME'
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911297
,p_name=>'P24_REC_ID'
,p_item_sequence=>10
,p_item_plug_id=>911296
,p_prompt=>'Record'
,p_display_as=>'NATIVE_POPUP_LOV'
,p_lov=>'select CATEGORY_NAME d, CATEGORY_ID r from med_category  order by CATEGORY_NAME'
,p_cSize=>40
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911301
,p_name=>'P24_CATEGORY_ID'
,p_item_sequence=>10
,p_item_plug_id=>911300
,p_prompt=>'ID'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911302
,p_name=>'P24_CATEGORY_NAME'
,p_item_sequence=>20
,p_item_plug_id=>911300
,p_prompt=>'Category Name'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>200
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911303
,p_name=>'P24_DESCRIPTION'
,p_item_sequence=>30
,p_item_plug_id=>911300
,p_prompt=>'Description'
,p_display_as=>'NATIVE_TEXTAREA'
,p_cSize=>50
,p_cMaxlength=>1000
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911304
,p_name=>'P24_STATUS'
,p_item_sequence=>40
,p_item_plug_id=>911300
,p_prompt=>'Status'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select ''A'',''Active'' from dual union all select ''I'',''Inactive'' from dual'
,p_cSize=>35
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911305
,p_process_sequence=>5
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Load Row'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'  v_rec med_category%rowtype;',
'begin',
'  if :P24_REC_ID is not null then',
'    select * into v_rec from med_category where CATEGORY_ID = :P24_REC_ID;',
'     :P24_CATEGORY_NAME := v_rec.CATEGORY_NAME; :P24_DESCRIPTION := v_rec.DESCRIPTION; :P24_STATUS := v_rec.STATUS;',
'  end if;',
'exception when no_data_found then null; end;'))
,p_process_clob_language=>'PLSQL'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911307
,p_process_sequence=>20
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Save'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  if :P24_REC_ID is null then',
'    insert into med_category (CATEGORY_ID, CATEGORY_NAME, DESCRIPTION, STATUS) values (:P24_CATEGORY_ID, :P24_CATEGORY_NAME, :P24_DESCRIPTION, :P24_STATUS);',
'  else',
'    update med_category set CATEGORY_NAME = :P24_CATEGORY_NAME, DESCRIPTION = :P24_DESCRIPTION, STATUS = :P24_STATUS where CATEGORY_ID = :P24_REC_ID;',
'  end if;',
'  apex_util.redirect_url(''f?p=&APP_ID.:24:&SESSION.'');',
'exception when others then',
'  apex_error.add_error(:P24_REC_ID, sqlerrm); raise;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911306
);
wwv_flow_imp_page.create_page_process(
 p_id=>911309
,p_process_sequence=>30
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Delete'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  delete from med_category where CATEGORY_ID = :P24_REC_ID;',
'  apex_util.redirect_url(''f?p=&APP_ID.:24:&SESSION.::P24_REC_ID:'');',
'exception when others then',
'  if sqlcode = -2292 then',
'    apex_error.add_error(:P24_REC_ID,''Record is referenced by other data and cannot be deleted.'');',
'  else raise; end if;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911308
);
wwv_flow_imp_page.create_page_button(
 p_id=>911298
,p_button_sequence=>20
,p_button_plug_id=>911296
,p_button_name=>'LOAD'
,p_button_static_id=>'LOAD'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Load'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911299
,p_button_sequence=>30
,p_button_plug_id=>911296
,p_button_name=>'NEW'
,p_button_static_id=>'NEW'
,p_button_action=>'RESET'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'New'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911306
,p_button_sequence=>10
,p_button_plug_id=>911300
,p_button_name=>'SAVE'
,p_button_static_id=>'SAVE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Save'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911308
,p_button_sequence=>30
,p_button_plug_id=>911300
,p_button_name=>'DELETE'
,p_button_static_id=>'DELETE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>7347660919680321258
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Delete'
,p_button_position=>'NEXT'
);
end;
/
prompt PAGE 26 MED-DOSAGE
begin
wwv_flow_imp_page.create_page(
 p_id=>26
,p_name=>'Dosage Forms'
,p_alias=>'MED-DOSAGE'
,p_step_title=>'Dosage Forms'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_protection_level=>'C'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911311
,p_plug_name=>'Select Record'
,p_plug_display_sequence=>5
,p_plug_display_point=>'BODY'
,p_plug_template=>6568547778806319863
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911315
,p_plug_name=>'Details'
,p_plug_display_sequence=>10
,p_plug_display_point=>'BODY'
,p_plug_template=>9070912133526059312
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911324
,p_plug_name=>'All Records'
,p_plug_display_sequence=>20
,p_plug_display_point=>'BODY'
,p_plug_template=>7099079838218790610
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_SQL_REPORT'
,p_plug_source=>'select DOSAGE_FORM_ID, DOSAGE_FORM, DESCRIPTION from med_dosage_form  order by DOSAGE_FORM'
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911312
,p_name=>'P26_REC_ID'
,p_item_sequence=>10
,p_item_plug_id=>911311
,p_prompt=>'Record'
,p_display_as=>'NATIVE_POPUP_LOV'
,p_lov=>'select DOSAGE_FORM d, DOSAGE_FORM_ID r from med_dosage_form  order by DOSAGE_FORM'
,p_cSize=>40
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911316
,p_name=>'P26_DOSAGE_FORM_ID'
,p_item_sequence=>10
,p_item_plug_id=>911315
,p_prompt=>'ID'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911317
,p_name=>'P26_DOSAGE_FORM'
,p_item_sequence=>20
,p_item_plug_id=>911315
,p_prompt=>'Dosage Form'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>100
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911318
,p_name=>'P26_DESCRIPTION'
,p_item_sequence=>30
,p_item_plug_id=>911315
,p_prompt=>'Description'
,p_display_as=>'NATIVE_TEXTAREA'
,p_cSize=>50
,p_cMaxlength=>1000
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911319
,p_process_sequence=>5
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Load Row'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'  v_rec med_dosage_form%rowtype;',
'begin',
'  if :P26_REC_ID is not null then',
'    select * into v_rec from med_dosage_form where DOSAGE_FORM_ID = :P26_REC_ID;',
'     :P26_DOSAGE_FORM := v_rec.DOSAGE_FORM; :P26_DESCRIPTION := v_rec.DESCRIPTION;',
'  end if;',
'exception when no_data_found then null; end;'))
,p_process_clob_language=>'PLSQL'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911321
,p_process_sequence=>20
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Save'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  if :P26_REC_ID is null then',
'    insert into med_dosage_form (DOSAGE_FORM_ID, DOSAGE_FORM, DESCRIPTION) values (:P26_DOSAGE_FORM_ID, :P26_DOSAGE_FORM, :P26_DESCRIPTION);',
'  else',
'    update med_dosage_form set DOSAGE_FORM = :P26_DOSAGE_FORM, DESCRIPTION = :P26_DESCRIPTION where DOSAGE_FORM_ID = :P26_REC_ID;',
'  end if;',
'  apex_util.redirect_url(''f?p=&APP_ID.:26:&SESSION.'');',
'exception when others then',
'  apex_error.add_error(:P26_REC_ID, sqlerrm); raise;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911320
);
wwv_flow_imp_page.create_page_process(
 p_id=>911323
,p_process_sequence=>30
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Delete'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  delete from med_dosage_form where DOSAGE_FORM_ID = :P26_REC_ID;',
'  apex_util.redirect_url(''f?p=&APP_ID.:26:&SESSION.::P26_REC_ID:'');',
'exception when others then',
'  if sqlcode = -2292 then',
'    apex_error.add_error(:P26_REC_ID,''Record is referenced by other data and cannot be deleted.'');',
'  else raise; end if;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911322
);
wwv_flow_imp_page.create_page_button(
 p_id=>911313
,p_button_sequence=>20
,p_button_plug_id=>911311
,p_button_name=>'LOAD'
,p_button_static_id=>'LOAD'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Load'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911314
,p_button_sequence=>30
,p_button_plug_id=>911311
,p_button_name=>'NEW'
,p_button_static_id=>'NEW'
,p_button_action=>'RESET'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'New'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911320
,p_button_sequence=>10
,p_button_plug_id=>911315
,p_button_name=>'SAVE'
,p_button_static_id=>'SAVE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Save'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911322
,p_button_sequence=>30
,p_button_plug_id=>911315
,p_button_name=>'DELETE'
,p_button_static_id=>'DELETE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>7347660919680321258
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Delete'
,p_button_position=>'NEXT'
);
end;
/
prompt PAGE 28 MED-UNIT
begin
wwv_flow_imp_page.create_page(
 p_id=>28
,p_name=>'Units'
,p_alias=>'MED-UNIT'
,p_step_title=>'Units'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_protection_level=>'C'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911325
,p_plug_name=>'Select Record'
,p_plug_display_sequence=>5
,p_plug_display_point=>'BODY'
,p_plug_template=>6568547778806319863
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911329
,p_plug_name=>'Details'
,p_plug_display_sequence=>10
,p_plug_display_point=>'BODY'
,p_plug_template=>9070912133526059312
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911338
,p_plug_name=>'All Records'
,p_plug_display_sequence=>20
,p_plug_display_point=>'BODY'
,p_plug_template=>7099079838218790610
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_SQL_REPORT'
,p_plug_source=>'select UNIT_ID, UNIT_NAME, DESCRIPTION from med_unit  order by UNIT_NAME'
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911326
,p_name=>'P28_REC_ID'
,p_item_sequence=>10
,p_item_plug_id=>911325
,p_prompt=>'Record'
,p_display_as=>'NATIVE_POPUP_LOV'
,p_lov=>'select UNIT_NAME d, UNIT_ID r from med_unit  order by UNIT_NAME'
,p_cSize=>40
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911330
,p_name=>'P28_UNIT_ID'
,p_item_sequence=>10
,p_item_plug_id=>911329
,p_prompt=>'ID'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911331
,p_name=>'P28_UNIT_NAME'
,p_item_sequence=>20
,p_item_plug_id=>911329
,p_prompt=>'Unit Name'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>100
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911332
,p_name=>'P28_DESCRIPTION'
,p_item_sequence=>30
,p_item_plug_id=>911329
,p_prompt=>'Description'
,p_display_as=>'NATIVE_TEXTAREA'
,p_cSize=>50
,p_cMaxlength=>1000
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911333
,p_process_sequence=>5
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Load Row'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'  v_rec med_unit%rowtype;',
'begin',
'  if :P28_REC_ID is not null then',
'    select * into v_rec from med_unit where UNIT_ID = :P28_REC_ID;',
'     :P28_UNIT_NAME := v_rec.UNIT_NAME; :P28_DESCRIPTION := v_rec.DESCRIPTION;',
'  end if;',
'exception when no_data_found then null; end;'))
,p_process_clob_language=>'PLSQL'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911335
,p_process_sequence=>20
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Save'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  if :P28_REC_ID is null then',
'    insert into med_unit (UNIT_ID, UNIT_NAME, DESCRIPTION) values (:P28_UNIT_ID, :P28_UNIT_NAME, :P28_DESCRIPTION);',
'  else',
'    update med_unit set UNIT_NAME = :P28_UNIT_NAME, DESCRIPTION = :P28_DESCRIPTION where UNIT_ID = :P28_REC_ID;',
'  end if;',
'  apex_util.redirect_url(''f?p=&APP_ID.:28:&SESSION.'');',
'exception when others then',
'  apex_error.add_error(:P28_REC_ID, sqlerrm); raise;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911334
);
wwv_flow_imp_page.create_page_process(
 p_id=>911337
,p_process_sequence=>30
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Delete'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  delete from med_unit where UNIT_ID = :P28_REC_ID;',
'  apex_util.redirect_url(''f?p=&APP_ID.:28:&SESSION.::P28_REC_ID:'');',
'exception when others then',
'  if sqlcode = -2292 then',
'    apex_error.add_error(:P28_REC_ID,''Record is referenced by other data and cannot be deleted.'');',
'  else raise; end if;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911336
);
wwv_flow_imp_page.create_page_button(
 p_id=>911327
,p_button_sequence=>20
,p_button_plug_id=>911325
,p_button_name=>'LOAD'
,p_button_static_id=>'LOAD'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Load'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911328
,p_button_sequence=>30
,p_button_plug_id=>911325
,p_button_name=>'NEW'
,p_button_static_id=>'NEW'
,p_button_action=>'RESET'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'New'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911334
,p_button_sequence=>10
,p_button_plug_id=>911329
,p_button_name=>'SAVE'
,p_button_static_id=>'SAVE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Save'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911336
,p_button_sequence=>30
,p_button_plug_id=>911329
,p_button_name=>'DELETE'
,p_button_static_id=>'DELETE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>7347660919680321258
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Delete'
,p_button_position=>'NEXT'
);
end;
/
prompt PAGE 30 PAR-CUSTOMER
begin
wwv_flow_imp_page.create_page(
 p_id=>30
,p_name=>'Customers'
,p_alias=>'PAR-CUSTOMER'
,p_step_title=>'Customers'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_protection_level=>'C'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911339
,p_plug_name=>'Select Record'
,p_plug_display_sequence=>5
,p_plug_display_point=>'BODY'
,p_plug_template=>6568547778806319863
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911343
,p_plug_name=>'Details'
,p_plug_display_sequence=>10
,p_plug_display_point=>'BODY'
,p_plug_template=>9070912133526059312
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911359
,p_plug_name=>'All Records'
,p_plug_display_sequence=>20
,p_plug_display_point=>'BODY'
,p_plug_template=>7099079838218790610
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_SQL_REPORT'
,p_plug_source=>'select CUSTOMER_ID, CUSTOMER_CODE, CUSTOMER_NAME, PHONE, PHONE2, EMAIL, ADDRESS, OPENING_BALANCE, OPENING_DATE, STATUS from par_customer  order by CUSTOMER_NAME'
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911340
,p_name=>'P30_REC_ID'
,p_item_sequence=>10
,p_item_plug_id=>911339
,p_prompt=>'Record'
,p_display_as=>'NATIVE_POPUP_LOV'
,p_lov=>'select CUSTOMER_NAME d, CUSTOMER_ID r from par_customer  order by CUSTOMER_NAME'
,p_cSize=>40
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911344
,p_name=>'P30_CUSTOMER_ID'
,p_item_sequence=>10
,p_item_plug_id=>911343
,p_prompt=>'ID'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911345
,p_name=>'P30_CUSTOMER_CODE'
,p_item_sequence=>20
,p_item_plug_id=>911343
,p_prompt=>'Code'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911346
,p_name=>'P30_CUSTOMER_NAME'
,p_item_sequence=>30
,p_item_plug_id=>911343
,p_prompt=>'Customer Name'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>300
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911347
,p_name=>'P30_PHONE'
,p_item_sequence=>40
,p_item_plug_id=>911343
,p_prompt=>'Phone'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911348
,p_name=>'P30_PHONE2'
,p_item_sequence=>50
,p_item_plug_id=>911343
,p_prompt=>'Phone 2'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911349
,p_name=>'P30_EMAIL'
,p_item_sequence=>60
,p_item_plug_id=>911343
,p_prompt=>'Email'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>200
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911350
,p_name=>'P30_ADDRESS'
,p_item_sequence=>70
,p_item_plug_id=>911343
,p_prompt=>'Address'
,p_display_as=>'NATIVE_TEXTAREA'
,p_cSize=>50
,p_cMaxlength=>1000
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911351
,p_name=>'P30_OPENING_BALANCE'
,p_item_sequence=>80
,p_item_plug_id=>911343
,p_prompt=>'Opening Balance'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911352
,p_name=>'P30_OPENING_DATE'
,p_item_sequence=>90
,p_item_plug_id=>911343
,p_prompt=>'Opening Date'
,p_display_as=>'NATIVE_DATE_PICKER'
,p_cMaxlength=>4000
,p_data_type=>'DATE'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911353
,p_name=>'P30_STATUS'
,p_item_sequence=>100
,p_item_plug_id=>911343
,p_prompt=>'Status'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select ''A'',''Active'' from dual union all select ''I'',''Inactive'' from dual'
,p_cSize=>35
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911354
,p_process_sequence=>5
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Load Row'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'  v_rec par_customer%rowtype;',
'begin',
'  if :P30_REC_ID is not null then',
'    select * into v_rec from par_customer where CUSTOMER_ID = :P30_REC_ID;',
'     :P30_CUSTOMER_CODE := v_rec.CUSTOMER_CODE; :P30_CUSTOMER_NAME := v_rec.CUSTOMER_NAME; :P30_PHONE := v_rec.PHONE; :P30_PHONE2 := v_rec.PHONE2; :P30_EMAIL := v_rec.EMAIL; :P30_ADDRESS := v_rec.ADDRESS; :P30_OPENING_BALANCE := v_rec.OPENING_BALANCE; :P30_OPENING_DATE := v_rec.OPENING_DATE; :P30_STATUS := v_rec.STATUS;',
'  end if;',
'exception when no_data_found then null; end;'))
,p_process_clob_language=>'PLSQL'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911356
,p_process_sequence=>20
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Save'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  if :P30_REC_ID is null then',
'    insert into par_customer (CUSTOMER_ID, CUSTOMER_CODE, CUSTOMER_NAME, PHONE, PHONE2, EMAIL, ADDRESS, OPENING_BALANCE, OPENING_DATE, STATUS) values (:P30_CUSTOMER_ID, :P30_CUSTOMER_CODE, :P30_CUSTOMER_NAME, :P30_PHONE, :P30_PHONE2, :P30_EMAIL, :P30_ADDRESS, :P30_OPENING_BALANCE, :P30_OPENING_DATE, :P30_STATUS);',
'  else',
'    update par_customer set CUSTOMER_CODE = :P30_CUSTOMER_CODE, CUSTOMER_NAME = :P30_CUSTOMER_NAME, PHONE = :P30_PHONE, PHONE2 = :P30_PHONE2, EMAIL = :P30_EMAIL, ADDRESS = :P30_ADDRESS, OPENING_BALANCE = :P30_OPENING_BALANCE, OPENING_DATE = :P30_OPENING_DATE, STATUS = :P30_STATUS where CUSTOMER_ID = :P30_REC_ID;',
'  end if;',
'  apex_util.redirect_url(''f?p=&APP_ID.:30:&SESSION.'');',
'exception when others then',
'  apex_error.add_error(:P30_REC_ID, sqlerrm); raise;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911355
);
wwv_flow_imp_page.create_page_process(
 p_id=>911358
,p_process_sequence=>30
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Delete'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  delete from par_customer where CUSTOMER_ID = :P30_REC_ID;',
'  apex_util.redirect_url(''f?p=&APP_ID.:30:&SESSION.::P30_REC_ID:'');',
'exception when others then',
'  if sqlcode = -2292 then',
'    apex_error.add_error(:P30_REC_ID,''Record is referenced by other data and cannot be deleted.'');',
'  else raise; end if;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911357
);
wwv_flow_imp_page.create_page_button(
 p_id=>911341
,p_button_sequence=>20
,p_button_plug_id=>911339
,p_button_name=>'LOAD'
,p_button_static_id=>'LOAD'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Load'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911342
,p_button_sequence=>30
,p_button_plug_id=>911339
,p_button_name=>'NEW'
,p_button_static_id=>'NEW'
,p_button_action=>'RESET'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'New'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911355
,p_button_sequence=>10
,p_button_plug_id=>911343
,p_button_name=>'SAVE'
,p_button_static_id=>'SAVE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Save'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911357
,p_button_sequence=>30
,p_button_plug_id=>911343
,p_button_name=>'DELETE'
,p_button_static_id=>'DELETE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>7347660919680321258
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Delete'
,p_button_position=>'NEXT'
);
end;
/
prompt PAGE 32 PAR-SUPPLIER
begin
wwv_flow_imp_page.create_page(
 p_id=>32
,p_name=>'Suppliers'
,p_alias=>'PAR-SUPPLIER'
,p_step_title=>'Suppliers'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_protection_level=>'C'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911360
,p_plug_name=>'Select Record'
,p_plug_display_sequence=>5
,p_plug_display_point=>'BODY'
,p_plug_template=>6568547778806319863
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911364
,p_plug_name=>'Details'
,p_plug_display_sequence=>10
,p_plug_display_point=>'BODY'
,p_plug_template=>9070912133526059312
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911382
,p_plug_name=>'All Records'
,p_plug_display_sequence=>20
,p_plug_display_point=>'BODY'
,p_plug_template=>7099079838218790610
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_SQL_REPORT'
,p_plug_source=>'select SUPPLIER_ID, SUPPLIER_CODE, SUPPLIER_NAME, CONTACT_PERSON, PHONE, PHONE2, EMAIL, ADDRESS, OPENING_BALANCE, OPENING_DATE, OPENING_TYPE, STATUS from par_supplier  order by SUPPLIER_NAME'
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911361
,p_name=>'P32_REC_ID'
,p_item_sequence=>10
,p_item_plug_id=>911360
,p_prompt=>'Record'
,p_display_as=>'NATIVE_POPUP_LOV'
,p_lov=>'select SUPPLIER_NAME d, SUPPLIER_ID r from par_supplier  order by SUPPLIER_NAME'
,p_cSize=>40
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911365
,p_name=>'P32_SUPPLIER_ID'
,p_item_sequence=>10
,p_item_plug_id=>911364
,p_prompt=>'ID'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911366
,p_name=>'P32_SUPPLIER_CODE'
,p_item_sequence=>20
,p_item_plug_id=>911364
,p_prompt=>'Code'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911367
,p_name=>'P32_SUPPLIER_NAME'
,p_item_sequence=>30
,p_item_plug_id=>911364
,p_prompt=>'Supplier Name'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>300
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911368
,p_name=>'P32_CONTACT_PERSON'
,p_item_sequence=>40
,p_item_plug_id=>911364
,p_prompt=>'Contact Person'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>200
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911369
,p_name=>'P32_PHONE'
,p_item_sequence=>50
,p_item_plug_id=>911364
,p_prompt=>'Phone'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911370
,p_name=>'P32_PHONE2'
,p_item_sequence=>60
,p_item_plug_id=>911364
,p_prompt=>'Phone 2'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911371
,p_name=>'P32_EMAIL'
,p_item_sequence=>70
,p_item_plug_id=>911364
,p_prompt=>'Email'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>200
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911372
,p_name=>'P32_ADDRESS'
,p_item_sequence=>80
,p_item_plug_id=>911364
,p_prompt=>'Address'
,p_display_as=>'NATIVE_TEXTAREA'
,p_cSize=>50
,p_cMaxlength=>1000
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911373
,p_name=>'P32_OPENING_BALANCE'
,p_item_sequence=>90
,p_item_plug_id=>911364
,p_prompt=>'Opening Balance'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911374
,p_name=>'P32_OPENING_DATE'
,p_item_sequence=>100
,p_item_plug_id=>911364
,p_prompt=>'Opening Date'
,p_display_as=>'NATIVE_DATE_PICKER'
,p_cMaxlength=>4000
,p_data_type=>'DATE'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911375
,p_name=>'P32_OPENING_TYPE'
,p_item_sequence=>110
,p_item_plug_id=>911364
,p_prompt=>'Opening Type'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select ''RECEIVABLE'',''Receivable'' from dual union all select ''PAYABLE'',''Payable'' from dual'
,p_cSize=>35
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911376
,p_name=>'P32_STATUS'
,p_item_sequence=>120
,p_item_plug_id=>911364
,p_prompt=>'Status'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select ''A'',''Active'' from dual union all select ''I'',''Inactive'' from dual'
,p_cSize=>35
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911377
,p_process_sequence=>5
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Load Row'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'  v_rec par_supplier%rowtype;',
'begin',
'  if :P32_REC_ID is not null then',
'    select * into v_rec from par_supplier where SUPPLIER_ID = :P32_REC_ID;',
'     :P32_SUPPLIER_CODE := v_rec.SUPPLIER_CODE; :P32_SUPPLIER_NAME := v_rec.SUPPLIER_NAME; :P32_CONTACT_PERSON := v_rec.CONTACT_PERSON; :P32_PHONE := v_rec.PHONE; :P32_PHONE2 := v_rec.PHONE2; :P32_EMAIL := v_rec.EMAIL; :P32_ADDRESS := v_rec.ADDRESS; :P32_OPENING_BALANCE := v_rec.OPENING_BALANCE; :P32_OPENING_DATE := v_rec.OPENING_DATE; :P32_OPENING_TYPE := v_rec.OPENING_TYPE; :P32_STATUS := v_rec.STATUS;',
'  end if;',
'exception when no_data_found then null; end;'))
,p_process_clob_language=>'PLSQL'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911379
,p_process_sequence=>20
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Save'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  if :P32_REC_ID is null then',
'    insert into par_supplier (SUPPLIER_ID, SUPPLIER_CODE, SUPPLIER_NAME, CONTACT_PERSON, PHONE, PHONE2, EMAIL, ADDRESS, OPENING_BALANCE, OPENING_DATE, OPENING_TYPE, STATUS) values (:P32_SUPPLIER_ID, :P32_SUPPLIER_CODE, :P32_SUPPLIER_NAME, :P32_CONTACT_PERSON, :P32_PHONE, :P32_PHONE2, :P32_EMAIL, :P32_ADDRESS, :P32_OPENING_BALANCE, :P32_OPENING_DATE, :P32_OPENING_TYPE, :P32_STATUS);',
'  else',
'    update par_supplier set SUPPLIER_CODE = :P32_SUPPLIER_CODE, SUPPLIER_NAME = :P32_SUPPLIER_NAME, CONTACT_PERSON = :P32_CONTACT_PERSON, PHONE = :P32_PHONE, PHONE2 = :P32_PHONE2, EMAIL = :P32_EMAIL, ADDRESS = :P32_ADDRESS, OPENING_BALANCE = :P32_OPENING_BALANCE, OPENING_DATE = :P32_OPENING_DATE, OPENING_TYPE = :P32_OPENING_TYPE, STATUS = :P32_STATUS where SUPPLIER_ID = :P32_REC_ID;',
'  end if;',
'  apex_util.redirect_url(''f?p=&APP_ID.:32:&SESSION.'');',
'exception when others then',
'  apex_error.add_error(:P32_REC_ID, sqlerrm); raise;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911378
);
wwv_flow_imp_page.create_page_process(
 p_id=>911381
,p_process_sequence=>30
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Delete'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  delete from par_supplier where SUPPLIER_ID = :P32_REC_ID;',
'  apex_util.redirect_url(''f?p=&APP_ID.:32:&SESSION.::P32_REC_ID:'');',
'exception when others then',
'  if sqlcode = -2292 then',
'    apex_error.add_error(:P32_REC_ID,''Record is referenced by other data and cannot be deleted.'');',
'  else raise; end if;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911380
);
wwv_flow_imp_page.create_page_button(
 p_id=>911362
,p_button_sequence=>20
,p_button_plug_id=>911360
,p_button_name=>'LOAD'
,p_button_static_id=>'LOAD'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Load'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911363
,p_button_sequence=>30
,p_button_plug_id=>911360
,p_button_name=>'NEW'
,p_button_static_id=>'NEW'
,p_button_action=>'RESET'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'New'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911378
,p_button_sequence=>10
,p_button_plug_id=>911364
,p_button_name=>'SAVE'
,p_button_static_id=>'SAVE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Save'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911380
,p_button_sequence=>30
,p_button_plug_id=>911364
,p_button_name=>'DELETE'
,p_button_static_id=>'DELETE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>7347660919680321258
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Delete'
,p_button_position=>'NEXT'
);
end;
/
prompt PAGE 98 FIN-ACCOUNT
begin
wwv_flow_imp_page.create_page(
 p_id=>98
,p_name=>'Chart of Accounts'
,p_alias=>'FIN-ACCOUNT'
,p_step_title=>'Chart of Accounts'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_protection_level=>'C'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911383
,p_plug_name=>'Select Record'
,p_plug_display_sequence=>5
,p_plug_display_point=>'BODY'
,p_plug_template=>6568547778806319863
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911387
,p_plug_name=>'Details'
,p_plug_display_sequence=>10
,p_plug_display_point=>'BODY'
,p_plug_template=>9070912133526059312
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911400
,p_plug_name=>'All Records'
,p_plug_display_sequence=>20
,p_plug_display_point=>'BODY'
,p_plug_template=>7099079838218790610
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_SQL_REPORT'
,p_plug_source=>'select ACCOUNT_ID, ACCOUNT_CODE, ACCOUNT_NAME, ACCOUNT_TYPE, SUB_TYPE, IS_GROUP, STATUS from fin_account  order by ACCOUNT_CODE'
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911384
,p_name=>'P98_REC_ID'
,p_item_sequence=>10
,p_item_plug_id=>911383
,p_prompt=>'Record'
,p_display_as=>'NATIVE_POPUP_LOV'
,p_lov=>'select ACCOUNT_CODE d, ACCOUNT_ID r from fin_account  order by ACCOUNT_CODE'
,p_cSize=>40
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911388
,p_name=>'P98_ACCOUNT_ID'
,p_item_sequence=>10
,p_item_plug_id=>911387
,p_prompt=>'ID'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911389
,p_name=>'P98_ACCOUNT_CODE'
,p_item_sequence=>20
,p_item_plug_id=>911387
,p_prompt=>'Code'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911390
,p_name=>'P98_ACCOUNT_NAME'
,p_item_sequence=>30
,p_item_plug_id=>911387
,p_prompt=>'Account Name'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>300
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911391
,p_name=>'P98_ACCOUNT_TYPE'
,p_item_sequence=>40
,p_item_plug_id=>911387
,p_prompt=>'Type'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select x,v from (select ''ASSET'' x,''Asset'' v from dual union all select ''LIABILITY'',''Liability'' from dual union all select ''EQUITY'',''Equity'' from dual union all select ''INCOME'',''Income'' from dual union all select ''EXPENSE'',''Expense'' from dual)'
,p_cSize=>35
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911392
,p_name=>'P98_SUB_TYPE'
,p_item_sequence=>50
,p_item_plug_id=>911387
,p_prompt=>'Sub Type'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>100
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911393
,p_name=>'P98_IS_GROUP'
,p_item_sequence=>60
,p_item_plug_id=>911387
,p_prompt=>'Group'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select ''Y'',''Yes'' from dual union all select ''N'',''No'' from dual'
,p_cSize=>10
,p_cMaxlength=>4000
,p_data_type=>'VARCHAR2'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911394
,p_name=>'P98_STATUS'
,p_item_sequence=>70
,p_item_plug_id=>911387
,p_prompt=>'Status'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select ''A'',''Active'' from dual union all select ''I'',''Inactive'' from dual'
,p_cSize=>35
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911395
,p_process_sequence=>5
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Load Row'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'  v_rec fin_account%rowtype;',
'begin',
'  if :P98_REC_ID is not null then',
'    select * into v_rec from fin_account where ACCOUNT_ID = :P98_REC_ID;',
'     :P98_ACCOUNT_CODE := v_rec.ACCOUNT_CODE; :P98_ACCOUNT_NAME := v_rec.ACCOUNT_NAME; :P98_ACCOUNT_TYPE := v_rec.ACCOUNT_TYPE; :P98_SUB_TYPE := v_rec.SUB_TYPE; :P98_IS_GROUP := v_rec.IS_GROUP; :P98_STATUS := v_rec.STATUS;',
'  end if;',
'exception when no_data_found then null; end;'))
,p_process_clob_language=>'PLSQL'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911397
,p_process_sequence=>20
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Save'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  if :P98_REC_ID is null then',
'    insert into fin_account (ACCOUNT_ID, ACCOUNT_CODE, ACCOUNT_NAME, ACCOUNT_TYPE, SUB_TYPE, IS_GROUP, STATUS) values (:P98_ACCOUNT_ID, :P98_ACCOUNT_CODE, :P98_ACCOUNT_NAME, :P98_ACCOUNT_TYPE, :P98_SUB_TYPE, :P98_IS_GROUP, :P98_STATUS);',
'  else',
'    update fin_account set ACCOUNT_CODE = :P98_ACCOUNT_CODE, ACCOUNT_NAME = :P98_ACCOUNT_NAME, ACCOUNT_TYPE = :P98_ACCOUNT_TYPE, SUB_TYPE = :P98_SUB_TYPE, IS_GROUP = :P98_IS_GROUP, STATUS = :P98_STATUS where ACCOUNT_ID = :P98_REC_ID;',
'  end if;',
'  apex_util.redirect_url(''f?p=&APP_ID.:98:&SESSION.'');',
'exception when others then',
'  apex_error.add_error(:P98_REC_ID, sqlerrm); raise;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911396
);
wwv_flow_imp_page.create_page_process(
 p_id=>911399
,p_process_sequence=>30
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Delete'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  delete from fin_account where ACCOUNT_ID = :P98_REC_ID;',
'  apex_util.redirect_url(''f?p=&APP_ID.:98:&SESSION.::P98_REC_ID:'');',
'exception when others then',
'  if sqlcode = -2292 then',
'    apex_error.add_error(:P98_REC_ID,''Record is referenced by other data and cannot be deleted.'');',
'  else raise; end if;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911398
);
wwv_flow_imp_page.create_page_button(
 p_id=>911385
,p_button_sequence=>20
,p_button_plug_id=>911383
,p_button_name=>'LOAD'
,p_button_static_id=>'LOAD'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Load'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911386
,p_button_sequence=>30
,p_button_plug_id=>911383
,p_button_name=>'NEW'
,p_button_static_id=>'NEW'
,p_button_action=>'RESET'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'New'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911396
,p_button_sequence=>10
,p_button_plug_id=>911387
,p_button_name=>'SAVE'
,p_button_static_id=>'SAVE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Save'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911398
,p_button_sequence=>30
,p_button_plug_id=>911387
,p_button_name=>'DELETE'
,p_button_static_id=>'DELETE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>7347660919680321258
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Delete'
,p_button_position=>'NEXT'
);
end;
/
prompt PAGE 116 FIN-EXPCAT
begin
wwv_flow_imp_page.create_page(
 p_id=>116
,p_name=>'Expense Categories'
,p_alias=>'FIN-EXPCAT'
,p_step_title=>'Expense Categories'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_protection_level=>'C'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911401
,p_plug_name=>'Select Record'
,p_plug_display_sequence=>5
,p_plug_display_point=>'BODY'
,p_plug_template=>6568547778806319863
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911405
,p_plug_name=>'Details'
,p_plug_display_sequence=>10
,p_plug_display_point=>'BODY'
,p_plug_template=>9070912133526059312
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911415
,p_plug_name=>'All Records'
,p_plug_display_sequence=>20
,p_plug_display_point=>'BODY'
,p_plug_template=>7099079838218790610
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_SQL_REPORT'
,p_plug_source=>'select EXP_CAT_ID, CAT_NAME, GL_ACCOUNT_ID, STATUS from fin_expense_category  order by CAT_NAME'
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911402
,p_name=>'P116_REC_ID'
,p_item_sequence=>10
,p_item_plug_id=>911401
,p_prompt=>'Record'
,p_display_as=>'NATIVE_POPUP_LOV'
,p_lov=>'select CAT_NAME d, EXP_CAT_ID r from fin_expense_category  order by CAT_NAME'
,p_cSize=>40
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911406
,p_name=>'P116_EXP_CAT_ID'
,p_item_sequence=>10
,p_item_plug_id=>911405
,p_prompt=>'ID'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911407
,p_name=>'P116_CAT_NAME'
,p_item_sequence=>20
,p_item_plug_id=>911405
,p_prompt=>'Category'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>200
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911408
,p_name=>'P116_GL_ACCOUNT_ID'
,p_item_sequence=>30
,p_item_plug_id=>911405
,p_prompt=>'GL Account'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select account_name, account_id from fin_account where status=''A'' order by account_name'
,p_cSize=>35
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911409
,p_name=>'P116_STATUS'
,p_item_sequence=>40
,p_item_plug_id=>911405
,p_prompt=>'Status'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select ''A'',''Active'' from dual union all select ''I'',''Inactive'' from dual'
,p_cSize=>35
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911410
,p_process_sequence=>5
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Load Row'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'  v_rec fin_expense_category%rowtype;',
'begin',
'  if :P116_REC_ID is not null then',
'    select * into v_rec from fin_expense_category where EXP_CAT_ID = :P116_REC_ID;',
'     :P116_CAT_NAME := v_rec.CAT_NAME; :P116_GL_ACCOUNT_ID := v_rec.GL_ACCOUNT_ID; :P116_STATUS := v_rec.STATUS;',
'  end if;',
'exception when no_data_found then null; end;'))
,p_process_clob_language=>'PLSQL'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911412
,p_process_sequence=>20
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Save'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  if :P116_REC_ID is null then',
'    insert into fin_expense_category (EXP_CAT_ID, CAT_NAME, GL_ACCOUNT_ID, STATUS) values (:P116_EXP_CAT_ID, :P116_CAT_NAME, :P116_GL_ACCOUNT_ID, :P116_STATUS);',
'  else',
'    update fin_expense_category set CAT_NAME = :P116_CAT_NAME, GL_ACCOUNT_ID = :P116_GL_ACCOUNT_ID, STATUS = :P116_STATUS where EXP_CAT_ID = :P116_REC_ID;',
'  end if;',
'  apex_util.redirect_url(''f?p=&APP_ID.:116:&SESSION.'');',
'exception when others then',
'  apex_error.add_error(:P116_REC_ID, sqlerrm); raise;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911411
);
wwv_flow_imp_page.create_page_process(
 p_id=>911414
,p_process_sequence=>30
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Delete'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  delete from fin_expense_category where EXP_CAT_ID = :P116_REC_ID;',
'  apex_util.redirect_url(''f?p=&APP_ID.:116:&SESSION.::P116_REC_ID:'');',
'exception when others then',
'  if sqlcode = -2292 then',
'    apex_error.add_error(:P116_REC_ID,''Record is referenced by other data and cannot be deleted.'');',
'  else raise; end if;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911413
);
wwv_flow_imp_page.create_page_button(
 p_id=>911403
,p_button_sequence=>20
,p_button_plug_id=>911401
,p_button_name=>'LOAD'
,p_button_static_id=>'LOAD'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Load'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911404
,p_button_sequence=>30
,p_button_plug_id=>911401
,p_button_name=>'NEW'
,p_button_static_id=>'NEW'
,p_button_action=>'RESET'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'New'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911411
,p_button_sequence=>10
,p_button_plug_id=>911405
,p_button_name=>'SAVE'
,p_button_static_id=>'SAVE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Save'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911413
,p_button_sequence=>30
,p_button_plug_id=>911405
,p_button_name=>'DELETE'
,p_button_static_id=>'DELETE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>7347660919680321258
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Delete'
,p_button_position=>'NEXT'
);
end;
/
prompt PAGE 112 SEC-ROLE
begin
wwv_flow_imp_page.create_page(
 p_id=>112
,p_name=>'Roles'
,p_alias=>'SEC-ROLE'
,p_step_title=>'Roles'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_protection_level=>'C'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911416
,p_plug_name=>'Select Record'
,p_plug_display_sequence=>5
,p_plug_display_point=>'BODY'
,p_plug_template=>6568547778806319863
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911420
,p_plug_name=>'Details'
,p_plug_display_sequence=>10
,p_plug_display_point=>'BODY'
,p_plug_template=>9070912133526059312
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911429
,p_plug_name=>'All Records'
,p_plug_display_sequence=>20
,p_plug_display_point=>'BODY'
,p_plug_template=>7099079838218790610
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_SQL_REPORT'
,p_plug_source=>'select ROLE_ID, ROLE_NAME, DESCRIPTION from sec_role  order by ROLE_NAME'
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911417
,p_name=>'P112_REC_ID'
,p_item_sequence=>10
,p_item_plug_id=>911416
,p_prompt=>'Record'
,p_display_as=>'NATIVE_POPUP_LOV'
,p_lov=>'select ROLE_NAME d, ROLE_ID r from sec_role  order by ROLE_NAME'
,p_cSize=>40
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911421
,p_name=>'P112_ROLE_ID'
,p_item_sequence=>10
,p_item_plug_id=>911420
,p_prompt=>'ID'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911422
,p_name=>'P112_ROLE_NAME'
,p_item_sequence=>20
,p_item_plug_id=>911420
,p_prompt=>'Role Name'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>100
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911423
,p_name=>'P112_DESCRIPTION'
,p_item_sequence=>30
,p_item_plug_id=>911420
,p_prompt=>'Description'
,p_display_as=>'NATIVE_TEXTAREA'
,p_cSize=>50
,p_cMaxlength=>1000
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911424
,p_process_sequence=>5
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Load Row'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'  v_rec sec_role%rowtype;',
'begin',
'  if :P112_REC_ID is not null then',
'    select * into v_rec from sec_role where ROLE_ID = :P112_REC_ID;',
'     :P112_ROLE_NAME := v_rec.ROLE_NAME; :P112_DESCRIPTION := v_rec.DESCRIPTION;',
'  end if;',
'exception when no_data_found then null; end;'))
,p_process_clob_language=>'PLSQL'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911426
,p_process_sequence=>20
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Save'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  if :P112_REC_ID is null then',
'    insert into sec_role (ROLE_ID, ROLE_NAME, DESCRIPTION) values (:P112_ROLE_ID, :P112_ROLE_NAME, :P112_DESCRIPTION);',
'  else',
'    update sec_role set ROLE_NAME = :P112_ROLE_NAME, DESCRIPTION = :P112_DESCRIPTION where ROLE_ID = :P112_REC_ID;',
'  end if;',
'  apex_util.redirect_url(''f?p=&APP_ID.:112:&SESSION.'');',
'exception when others then',
'  apex_error.add_error(:P112_REC_ID, sqlerrm); raise;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911425
);
wwv_flow_imp_page.create_page_process(
 p_id=>911428
,p_process_sequence=>30
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Delete'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  delete from sec_role where ROLE_ID = :P112_REC_ID;',
'  apex_util.redirect_url(''f?p=&APP_ID.:112:&SESSION.::P112_REC_ID:'');',
'exception when others then',
'  if sqlcode = -2292 then',
'    apex_error.add_error(:P112_REC_ID,''Record is referenced by other data and cannot be deleted.'');',
'  else raise; end if;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911427
);
wwv_flow_imp_page.create_page_button(
 p_id=>911418
,p_button_sequence=>20
,p_button_plug_id=>911416
,p_button_name=>'LOAD'
,p_button_static_id=>'LOAD'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Load'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911419
,p_button_sequence=>30
,p_button_plug_id=>911416
,p_button_name=>'NEW'
,p_button_static_id=>'NEW'
,p_button_action=>'RESET'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'New'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911425
,p_button_sequence=>10
,p_button_plug_id=>911420
,p_button_name=>'SAVE'
,p_button_static_id=>'SAVE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Save'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911427
,p_button_sequence=>30
,p_button_plug_id=>911420
,p_button_name=>'DELETE'
,p_button_static_id=>'DELETE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>7347660919680321258
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Delete'
,p_button_position=>'NEXT'
);
end;
/
prompt PAGE 114 SEC-PERM
begin
wwv_flow_imp_page.create_page(
 p_id=>114
,p_name=>'Permissions'
,p_alias=>'SEC-PERM'
,p_step_title=>'Permissions'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_protection_level=>'C'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911430
,p_plug_name=>'Select Record'
,p_plug_display_sequence=>5
,p_plug_display_point=>'BODY'
,p_plug_template=>6568547778806319863
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911434
,p_plug_name=>'Details'
,p_plug_display_sequence=>10
,p_plug_display_point=>'BODY'
,p_plug_template=>9070912133526059312
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911442
,p_plug_name=>'All Records'
,p_plug_display_sequence=>20
,p_plug_display_point=>'BODY'
,p_plug_template=>7099079838218790610
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_SQL_REPORT'
,p_plug_source=>'select PERM_ID, PERM_CODE, PERM_NAME, MODULE from sec_permission  order by MODULE, PERM_CODE'
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911431
,p_name=>'P114_REC_ID'
,p_item_sequence=>10
,p_item_plug_id=>911430
,p_prompt=>'Record'
,p_display_as=>'NATIVE_POPUP_LOV'
,p_lov=>'select PERM_ID d, PERM_ID r from sec_permission  order by PERM_ID'
,p_cSize=>40
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911435
,p_name=>'P114_PERM_ID'
,p_item_sequence=>10
,p_item_plug_id=>911434
,p_prompt=>'ID'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911436
,p_name=>'P114_PERM_CODE'
,p_item_sequence=>20
,p_item_plug_id=>911434
,p_prompt=>'Code'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>100
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911437
,p_name=>'P114_PERM_NAME'
,p_item_sequence=>30
,p_item_plug_id=>911434
,p_prompt=>'Name'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>300
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911438
,p_name=>'P114_MODULE'
,p_item_sequence=>40
,p_item_plug_id=>911434
,p_prompt=>'Module'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>100
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911439
,p_process_sequence=>5
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Load Row'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'  v_rec sec_permission%rowtype;',
'begin',
'  if :P114_REC_ID is not null then',
'    select * into v_rec from sec_permission where PERM_ID = :P114_REC_ID;',
'     :P114_PERM_CODE := v_rec.PERM_CODE; :P114_PERM_NAME := v_rec.PERM_NAME; :P114_MODULE := v_rec.MODULE;',
'  end if;',
'exception when no_data_found then null; end;'))
,p_process_clob_language=>'PLSQL'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911441
,p_process_sequence=>20
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Save'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  if :P114_REC_ID is null then',
'    insert into sec_permission (PERM_ID, PERM_CODE, PERM_NAME, MODULE) values (:P114_PERM_ID, :P114_PERM_CODE, :P114_PERM_NAME, :P114_MODULE);',
'  else',
'    update sec_permission set PERM_CODE = :P114_PERM_CODE, PERM_NAME = :P114_PERM_NAME, MODULE = :P114_MODULE where PERM_ID = :P114_REC_ID;',
'  end if;',
'  apex_util.redirect_url(''f?p=&APP_ID.:114:&SESSION.'');',
'exception when others then',
'  apex_error.add_error(:P114_REC_ID, sqlerrm); raise;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911440
);
wwv_flow_imp_page.create_page_button(
 p_id=>911432
,p_button_sequence=>20
,p_button_plug_id=>911430
,p_button_name=>'LOAD'
,p_button_static_id=>'LOAD'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Load'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911433
,p_button_sequence=>30
,p_button_plug_id=>911430
,p_button_name=>'NEW'
,p_button_static_id=>'NEW'
,p_button_action=>'RESET'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'New'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911440
,p_button_sequence=>10
,p_button_plug_id=>911434
,p_button_name=>'SAVE'
,p_button_static_id=>'SAVE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Save'
);
end;
/
commit;
exit
