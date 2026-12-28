set serveroutput on size 100000 define off feedback off verify off sqlprefix off pages 0 lines 400
begin
  apex_230200.wwv_flow.g_flow_id := 100;
  apex_230200.wwv_flow_security.g_security_group_id := 1600983178250910;
  apex_230200.wwv_flow_imp.set_version('2023.10.31','23.2.0');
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
 p_id=>911566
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
 p_id=>911570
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
 p_id=>911586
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
 p_id=>911567
,p_name=>'P30_REC_ID'
,p_item_sequence=>10
,p_item_plug_id=>911566
,p_prompt=>'Record'
,p_display_as=>'NATIVE_POPUP_LOV'
,p_lov=>'select CUSTOMER_NAME d, CUSTOMER_ID r from par_customer  order by CUSTOMER_NAME'
,p_cSize=>40
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911571
,p_name=>'P30_CUSTOMER_ID'
,p_item_sequence=>10
,p_item_plug_id=>911570
,p_prompt=>'ID'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911572
,p_name=>'P30_CUSTOMER_CODE'
,p_item_sequence=>20
,p_item_plug_id=>911570
,p_prompt=>'Code'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911573
,p_name=>'P30_CUSTOMER_NAME'
,p_item_sequence=>30
,p_item_plug_id=>911570
,p_prompt=>'Customer Name'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>300
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911574
,p_name=>'P30_PHONE'
,p_item_sequence=>40
,p_item_plug_id=>911570
,p_prompt=>'Phone'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911575
,p_name=>'P30_PHONE2'
,p_item_sequence=>50
,p_item_plug_id=>911570
,p_prompt=>'Phone 2'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911576
,p_name=>'P30_EMAIL'
,p_item_sequence=>60
,p_item_plug_id=>911570
,p_prompt=>'Email'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>200
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911577
,p_name=>'P30_ADDRESS'
,p_item_sequence=>70
,p_item_plug_id=>911570
,p_prompt=>'Address'
,p_display_as=>'NATIVE_TEXTAREA'
,p_cSize=>50
,p_cMaxlength=>1000
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911578
,p_name=>'P30_OPENING_BALANCE'
,p_item_sequence=>80
,p_item_plug_id=>911570
,p_prompt=>'Opening Balance'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911579
,p_name=>'P30_OPENING_DATE'
,p_item_sequence=>90
,p_item_plug_id=>911570
,p_prompt=>'Opening Date'
,p_display_as=>'NATIVE_DATE_PICKER_APEX'
,p_cMaxlength=>4000
,p_data_type=>'VARCHAR2'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911580
,p_name=>'P30_STATUS'
,p_item_sequence=>100
,p_item_plug_id=>911570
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
 p_id=>911581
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
 p_id=>911583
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
,p_process_when_button_id=>911582
);
wwv_flow_imp_page.create_page_process(
 p_id=>911585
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
,p_process_when_button_id=>911584
);
wwv_flow_imp_page.create_page_button(
 p_id=>911568
,p_button_sequence=>20
,p_button_plug_id=>911566
,p_button_name=>'LOAD'
,p_button_static_id=>'LOAD'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Load'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911569
,p_button_sequence=>30
,p_button_plug_id=>911566
,p_button_name=>'NEW'
,p_button_static_id=>'NEW'
,p_button_action=>'RESET'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'New'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911582
,p_button_sequence=>10
,p_button_plug_id=>911570
,p_button_name=>'SAVE'
,p_button_static_id=>'SAVE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Save'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911584
,p_button_sequence=>30
,p_button_plug_id=>911570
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
 p_id=>911587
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
 p_id=>911591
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
 p_id=>911609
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
 p_id=>911588
,p_name=>'P32_REC_ID'
,p_item_sequence=>10
,p_item_plug_id=>911587
,p_prompt=>'Record'
,p_display_as=>'NATIVE_POPUP_LOV'
,p_lov=>'select SUPPLIER_NAME d, SUPPLIER_ID r from par_supplier  order by SUPPLIER_NAME'
,p_cSize=>40
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911592
,p_name=>'P32_SUPPLIER_ID'
,p_item_sequence=>10
,p_item_plug_id=>911591
,p_prompt=>'ID'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911593
,p_name=>'P32_SUPPLIER_CODE'
,p_item_sequence=>20
,p_item_plug_id=>911591
,p_prompt=>'Code'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911594
,p_name=>'P32_SUPPLIER_NAME'
,p_item_sequence=>30
,p_item_plug_id=>911591
,p_prompt=>'Supplier Name'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>300
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911595
,p_name=>'P32_CONTACT_PERSON'
,p_item_sequence=>40
,p_item_plug_id=>911591
,p_prompt=>'Contact Person'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>200
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911596
,p_name=>'P32_PHONE'
,p_item_sequence=>50
,p_item_plug_id=>911591
,p_prompt=>'Phone'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911597
,p_name=>'P32_PHONE2'
,p_item_sequence=>60
,p_item_plug_id=>911591
,p_prompt=>'Phone 2'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911598
,p_name=>'P32_EMAIL'
,p_item_sequence=>70
,p_item_plug_id=>911591
,p_prompt=>'Email'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cMaxlength=>200
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911599
,p_name=>'P32_ADDRESS'
,p_item_sequence=>80
,p_item_plug_id=>911591
,p_prompt=>'Address'
,p_display_as=>'NATIVE_TEXTAREA'
,p_cSize=>50
,p_cMaxlength=>1000
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911600
,p_name=>'P32_OPENING_BALANCE'
,p_item_sequence=>90
,p_item_plug_id=>911591
,p_prompt=>'Opening Balance'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_cMaxlength=>4000
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911601
,p_name=>'P32_OPENING_DATE'
,p_item_sequence=>100
,p_item_plug_id=>911591
,p_prompt=>'Opening Date'
,p_display_as=>'NATIVE_DATE_PICKER_APEX'
,p_cMaxlength=>4000
,p_data_type=>'VARCHAR2'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911602
,p_name=>'P32_OPENING_TYPE'
,p_item_sequence=>110
,p_item_plug_id=>911591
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
 p_id=>911603
,p_name=>'P32_STATUS'
,p_item_sequence=>120
,p_item_plug_id=>911591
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
 p_id=>911604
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
 p_id=>911606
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
,p_process_when_button_id=>911605
);
wwv_flow_imp_page.create_page_process(
 p_id=>911608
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
,p_process_when_button_id=>911607
);
wwv_flow_imp_page.create_page_button(
 p_id=>911589
,p_button_sequence=>20
,p_button_plug_id=>911587
,p_button_name=>'LOAD'
,p_button_static_id=>'LOAD'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Load'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911590
,p_button_sequence=>30
,p_button_plug_id=>911587
,p_button_name=>'NEW'
,p_button_static_id=>'NEW'
,p_button_action=>'RESET'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'New'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911605
,p_button_sequence=>10
,p_button_plug_id=>911591
,p_button_name=>'SAVE'
,p_button_static_id=>'SAVE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Save'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911607
,p_button_sequence=>30
,p_button_plug_id=>911591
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
commit;
exit
