set serveroutput on size 100000 define off feedback off verify off sqlprefix off pages 0 lines 400
begin
  apex_230200.wwv_flow.g_flow_id := 100;
  apex_230200.wwv_flow_security.g_security_group_id := 1600983178250910;
  apex_230200.wwv_flow_imp.set_version('2023.10.31','23.2.0');
end;
/
prompt PAGE 10 COMPANY
begin
wwv_flow_imp_page.create_page(
 p_id=>10
,p_name=>'Company Settings'
,p_alias=>'COMPANY'
,p_step_title=>'Company Settings'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_protection_level=>'C'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911670
,p_plug_name=>'Company Profile'
,p_plug_display_sequence=>10
,p_plug_display_point=>'BODY'
,p_plug_template=>9070912133526059312
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911671
,p_name=>'P10_COMPANY_ID'
,p_item_sequence=>1
,p_item_plug_id=>911670
,p_prompt=>'P10_COMPANY_ID'
,p_display_as=>'NATIVE_HIDDEN'
,p_field_template=>'7039339104148359505'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911672
,p_name=>'P10_COMPANY_NAME'
,p_item_sequence=>10
,p_item_plug_id=>911670
,p_prompt=>'Company Name'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911673
,p_name=>'P10_LEGAL_NAME'
,p_item_sequence=>20
,p_item_plug_id=>911670
,p_prompt=>'Legal Name'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911674
,p_name=>'P10_ADDRESS'
,p_item_sequence=>30
,p_item_plug_id=>911670
,p_prompt=>'Address'
,p_display_as=>'NATIVE_TEXTAREA'
,p_cSize=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911675
,p_name=>'P10_PHONE'
,p_item_sequence=>40
,p_item_plug_id=>911670
,p_prompt=>'Phone'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911676
,p_name=>'P10_PHONE2'
,p_item_sequence=>50
,p_item_plug_id=>911670
,p_prompt=>'Phone 2'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911677
,p_name=>'P10_EMAIL'
,p_item_sequence=>60
,p_item_plug_id=>911670
,p_prompt=>'Email'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911678
,p_name=>'P10_WEBSITE'
,p_item_sequence=>70
,p_item_plug_id=>911670
,p_prompt=>'Website'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911679
,p_name=>'P10_TAX_ID'
,p_item_sequence=>80
,p_item_plug_id=>911670
,p_prompt=>'Tax ID'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911680
,p_name=>'P10_CURRENCY_CODE'
,p_item_sequence=>90
,p_item_plug_id=>911670
,p_prompt=>'Currency Code'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911681
,p_name=>'P10_CURRENCY_SYMBOL'
,p_item_sequence=>100
,p_item_plug_id=>911670
,p_prompt=>'Currency Symbol'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911682
,p_name=>'P10_INVOICE_PREFIX'
,p_item_sequence=>110
,p_item_plug_id=>911670
,p_prompt=>'Invoice Prefix'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911683
,p_name=>'P10_PURCHASE_PREFIX'
,p_item_sequence=>120
,p_item_plug_id=>911670
,p_prompt=>'Purchase Prefix'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911684
,p_name=>'P10_RETURN_PREFIX'
,p_item_sequence=>130
,p_item_plug_id=>911670
,p_prompt=>'Return Prefix'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911685
,p_name=>'P10_FOOTER_MESSAGE'
,p_item_sequence=>140
,p_item_plug_id=>911670
,p_prompt=>'Invoice Footer'
,p_display_as=>'NATIVE_TEXTAREA'
,p_cSize=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911686
,p_name=>'P10_NEAR_EXPIRY_DAYS'
,p_item_sequence=>150
,p_item_plug_id=>911670
,p_prompt=>'Near Expiry Days (days)'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>10
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911687
,p_name=>'P10_LOW_STOCK_DEFAULT'
,p_item_sequence=>160
,p_item_plug_id=>911670
,p_prompt=>'Default Reorder Level'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>10
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911688
,p_process_sequence=>5
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Load Company'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare v_rec org_company%rowtype;',
'begin',
'  select * into v_rec from org_company where company_id = apharma.pkg_util.company_id();',
'  :P10_COMPANY_ID := v_rec.company_id;',
'  :P10_COMPANY_NAME:=v_rec.company_name; :P10_LEGAL_NAME:=v_rec.legal_name;',
'  :P10_ADDRESS:=v_rec.address; :P10_PHONE:=v_rec.phone; :P10_PHONE2:=v_rec.email;',
'  :P10_EMAIL:=v_rec.email; :P10_WEBSITE:=v_rec.website; :P10_TAX_ID:=v_rec.tax_id;',
'  :P10_CURRENCY_CODE:=v_rec.currency_code; :P10_CURRENCY_SYMBOL:=v_rec.currency_symbol;',
'  :P10_INVOICE_PREFIX:=v_rec.invoice_prefix; :P10_PURCHASE_PREFIX:=v_rec.purchase_prefix;',
'  :P10_RETURN_PREFIX:=v_rec.return_prefix; :P10_FOOTER_MESSAGE:=v_rec.footer_message;',
'  :P10_NEAR_EXPIRY_DAYS:=v_rec.near_expiry_days; :P10_LOW_STOCK_DEFAULT:=v_rec.low_stock_default;',
'exception when no_data_found then null; end;'))
,p_process_clob_language=>'PLSQL'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911689
,p_process_sequence=>10
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Save Company'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'begin',
'  update org_company set',
'    company_name=:P10_COMPANY_NAME, legal_name=:P10_LEGAL_NAME, address=:P10_ADDRESS,',
'    phone=:P10_PHONE, email=:P10_EMAIL, website=:P10_WEBSITE, tax_id=:P10_TAX_ID,',
'    currency_code=:P10_CURRENCY_CODE, currency_symbol=:P10_CURRENCY_SYMBOL,',
'    invoice_prefix=:P10_INVOICE_PREFIX, purchase_prefix=:P10_PURCHASE_PREFIX,',
'    return_prefix=:P10_RETURN_PREFIX, footer_message=:P10_FOOTER_MESSAGE,',
'    near_expiry_days=:P10_NEAR_EXPIRY_DAYS, low_stock_default=:P10_LOW_STOCK_DEFAULT,',
'    updated_by=apharma.util_current_username, updated_date=systimestamp',
'  where company_id = apharma.pkg_util.company_id();',
'  apex_util.redirect_url(''f?p=&APP_ID.:10:&SESSION.'');',
'exception when others then apex_error.add_error(:P10_COMPANY_ID, sqlerrm); raise; end;'))
,p_process_clob_language=>'PLSQL'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911690
,p_button_sequence=>10
,p_button_plug_id=>911670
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
prompt PAGE 15 DOCSEQ
begin
wwv_flow_imp_page.create_page(
 p_id=>15
,p_name=>'Document Sequences'
,p_alias=>'DOCSEQ'
,p_step_title=>'Document Sequences'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_protection_level=>'C'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911691
,p_plug_name=>'Sequences'
,p_plug_display_sequence=>10
,p_plug_display_point=>'BODY'
,p_plug_template=>7099079838218790610
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_SQL_REPORT'
,p_plug_source=>'select doc_type, period, last_value from org_doc_sequence order by doc_type, period'
,p_translate_title=>'N'
);
end;
/
prompt PAGE 40 PURCHASE
begin
wwv_flow_imp_page.create_page(
 p_id=>40
,p_name=>'Purchase Entry'
,p_alias=>'PURCHASE'
,p_step_title=>'Purchase Entry'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_protection_level=>'C'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911692
,p_plug_name=>'Purchase Header'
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
 p_id=>911703
,p_plug_name=>'Add Item'
,p_plug_display_sequence=>20
,p_plug_display_point=>'BODY'
,p_plug_template=>6568547778806319863
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_STATIC'
,p_plug_source=>' '
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911712
,p_plug_name=>'Purchase Items'
,p_plug_display_sequence=>30
,p_plug_display_point=>'BODY'
,p_plug_template=>9070912133526059312
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_PLSQL'
,p_plug_source=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'  l_cart clob := nvl(:P40_CART,''[]'');',
'  l_i number := 0; l_tot number := 0;',
'begin',
'  sys.htp.p(''<table class="t-Report-report" style="width:100%"><tr><th>#</th><th>Medicine</th><th>Batch</th><th>Expiry</th><th>Qty</th><th>Rate</th><th>Disc</th><th>Tax</th><th>Total</th><th></th></tr>'');',
'  for r in (select jt.*, rownum rn from json_table(l_cart,''$[*]''',
'      columns (med_id number path ''$.med_id'', qty number path ''$.qty'', rate number path ''$.rate'',',
'               batch_no varchar2(100) path ''$.batch_no'', expiry_date varchar2(10) path ''$.expiry_date'',',
'               discount number path ''$.discount'', tax number path ''$.tax'')) jt) loop',
'    l_i := l_i + 1;',
'    l_tot := l_tot + round(r.qty*r.rate - nvl(r.discount,0) + nvl(r.tax,0),2);',
'    sys.htp.p(''<tr><td>''||l_i||''</td><td>''||nvl((select med_name from med_mst where med_id=r.med_id),''#''||r.med_id)||',
'      ''</td><td>''||nvl(r.batch_no,''-'')||''</td><td>''||nvl(r.expiry_date,''-'')||''</td><td>''||r.qty||',
'      ''</td><td>''||to_char(r.rate,''FM999,999,990.00'')||''</td><td>''||nvl(r.discount,0)||',
'      ''</td><td>''||nvl(r.tax,0)||''</td><td>''||to_char(round(r.qty*r.rate-nvl(r.discount,0)+nvl(r.tax,0),2),''FM999,999,990.00'')||',
'      ''</td><td><a href="f?p=&APP_ID.:40:&SESSION.:::DEL:''||l_i||''">Remove</a></td></tr>'');',
'  end loop;',
'  sys.htp.p(''<tr><td colspan="8" style="text-align:right"><b>Estimated Total</b></td><td><b>''||to_char(l_tot,''FM999,999,990.00'')||''</b></td><td></td></tr></table>'');',
'  if l_i=0 then sys.htp.p(''<p>No items added yet.</p>''); end if;',
'end;'))
,p_function_body_language=>'PLSQL'
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911720
,p_plug_name=>'Recent Purchases'
,p_plug_display_sequence=>40
,p_plug_display_point=>'BODY'
,p_plug_template=>7099079838218790610
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_SQL_REPORT'
,p_plug_source=>'select pur_no, supplier_id, pur_date, status, net_amount, paid_amount, due_amount from pur_header order by pur_id desc fetch first 20 rows only'
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911693
,p_name=>'P40_CART'
,p_item_sequence=>1
,p_item_plug_id=>911692
,p_prompt=>'P40_CART'
,p_display_as=>'NATIVE_HIDDEN'
,p_field_template=>'7039339104148359505'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911694
,p_name=>'P40_MSG'
,p_item_sequence=>2
,p_item_plug_id=>911692
,p_prompt=>'P40_MSG'
,p_display_as=>'NATIVE_DISPLAY_ONLY'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911695
,p_name=>'P40_SUPPLIER'
,p_item_sequence=>10
,p_item_plug_id=>911692
,p_prompt=>'Supplier'
,p_is_required=>true
,p_display_as=>'NATIVE_POPUP_LOV'
,p_lov=>'select supplier_name, supplier_id from par_supplier where status=''A'' order by supplier_name'
,p_cSize=>40
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911696
,p_name=>'P40_PUR_DATE'
,p_item_sequence=>20
,p_item_plug_id=>911692
,p_prompt=>'Date'
,p_display_as=>'NATIVE_DATE_PICKER_APEX'
,p_cSize=>12
,p_data_type=>'VARCHAR2'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911697
,p_name=>'P40_WAREHOUSE'
,p_item_sequence=>30
,p_item_plug_id=>911692
,p_prompt=>'Warehouse'
,p_is_required=>true
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select warehouse_name, warehouse_id from org_warehouse where status=''A'' order by warehouse_name'
,p_cSize=>35
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911698
,p_name=>'P40_NOTES'
,p_item_sequence=>40
,p_item_plug_id=>911692
,p_prompt=>'Notes'
,p_display_as=>'NATIVE_TEXTAREA'
,p_cSize=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911699
,p_name=>'P40_DISCOUNT_TYPE'
,p_item_sequence=>50
,p_item_plug_id=>911692
,p_prompt=>'Discount Type'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select ''NONE'',''None'' from dual union all select ''PERCENT'',''Percent %'' from dual union all select ''FIXED'',''Fixed Tk'' from dual'
,p_cSize=>15
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911700
,p_name=>'P40_DISCOUNT_VALUE'
,p_item_sequence=>60
,p_item_plug_id=>911692
,p_prompt=>'Discount Value'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>12
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911701
,p_name=>'P40_PAID'
,p_item_sequence=>70
,p_item_plug_id=>911692
,p_prompt=>'Amount Paid'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>15
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911702
,p_name=>'P40_PAY_METHOD'
,p_item_sequence=>80
,p_item_plug_id=>911692
,p_prompt=>'Payment Method'
,p_display_as=>'NATIVE_SELECT_LIST'
,p_lov=>'select ''CASH'',''Cash'' from dual union all select ''BANK'',''Bank'' from dual union all select ''MFS'',''MFS'' from dual union all select ''CARD'',''Card'' from dual'
,p_cSize=>15
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911704
,p_name=>'P40_MED'
,p_item_sequence=>10
,p_item_plug_id=>911703
,p_prompt=>'Medicine'
,p_is_required=>true
,p_display_as=>'NATIVE_POPUP_LOV'
,p_lov=>'select med_name||'' - ''||nvl(strength,'''')||'' [''||med_code||'']'' d, med_id r from med_mst where status=''A'' order by med_name'
,p_cSize=>50
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911705
,p_name=>'P40_BATCH'
,p_item_sequence=>20
,p_item_plug_id=>911703
,p_prompt=>'Batch No'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>20
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911706
,p_name=>'P40_EXPIRY'
,p_item_sequence=>30
,p_item_plug_id=>911703
,p_prompt=>'Expiry'
,p_display_as=>'NATIVE_DATE_PICKER_APEX'
,p_cSize=>12
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911707
,p_name=>'P40_QTY'
,p_item_sequence=>40
,p_item_plug_id=>911703
,p_prompt=>'Qty'
,p_is_required=>true
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>10
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911708
,p_name=>'P40_RATE'
,p_item_sequence=>50
,p_item_plug_id=>911703
,p_prompt=>'Rate'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>12
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911709
,p_name=>'P40_DISC'
,p_item_sequence=>60
,p_item_plug_id=>911703
,p_prompt=>'Line Disc'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>10
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911710
,p_name=>'P40_TAX'
,p_item_sequence=>70
,p_item_plug_id=>911703
,p_prompt=>'Tax'
,p_display_as=>'NATIVE_TEXT_FIELD'
,p_cSize=>10
,p_data_type=>'NUMBER'
,p_field_template=>'7317154212072806530'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_item(
 p_id=>911716
,p_name=>'P40_DEL'
,p_item_sequence=>3
,p_item_plug_id=>911692
,p_prompt=>'P40_DEL'
,p_display_as=>'NATIVE_HIDDEN'
,p_field_template=>'7039339104148359505'
,p_item_template_options=>'#DEFAULT#'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911719
,p_process_sequence=>1
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Init Cart'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'if :P40_CART is null then :P40_CART := ''[]''; end if;'))
,p_process_clob_language=>'PLSQL'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911713
,p_process_sequence=>10
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Add Line'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'  l_cart clob := nvl(:P40_CART,''[]'');',
'begin',
'  :P40_CART := rtrim(l_cart,'']'') || case when l_cart=''[]'' then '''' else '','' end ||',
'    json_object(''med_id'' value :P40_MED,''qty'' value :P40_QTY,''rate'' value :P40_RATE,',
'      ''batch_no'' value :P40_BATCH,''expiry_date'' value :P40_EXPIRY,',
'      ''discount'' value nvl(:P40_DISC,0),''tax'' value nvl(:P40_TAX,0)) || '']'';',
'  :P40_MED:=null; :P40_QTY:=null; :P40_RATE:=null;',
'  :P40_BATCH:=null; :P40_EXPIRY:=null; :P40_DISC:=null; :P40_TAX:=null;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911711
);
wwv_flow_imp_page.create_page_process(
 p_id=>911715
,p_process_sequence=>5
,p_process_point=>'BEFORE_HEADER'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Delete Line'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'  l_cart clob := nvl(:P40_CART,''[]''); l_new clob := ''[''; l_first boolean := true;',
'begin',
'  for r in (select jt.*, rownum rn from json_table(l_cart,''$[*]''',
'      columns (med_id number path ''$.med_id'', qty number path ''$.qty'', rate number path ''$.rate'',',
'               batch_no varchar2(100) path ''$.batch_no'', expiry_date varchar2(10) path ''$.expiry_date'',',
'               discount number path ''$.discount'', tax number path ''$.tax'')) jt) loop',
'    if r.rn <> to_number(:P40_DEL) then',
'      if not l_first then l_new := l_new||'',''; end if; l_first:=false;',
'      l_new := l_new || json_object(''med_id'' value r.med_id,''qty'' value r.qty,''rate'' value r.rate,',
'        ''batch_no'' value r.batch_no,''expiry_date'' value r.expiry_date,''discount'' value r.discount,''tax'' value r.tax);',
'    end if;',
'  end loop;',
'  :P40_CART := l_new||'']'';',
'  apex_util.redirect_url(''f?p=&APP_ID.:40:&SESSION.'');',
'end;'))
,p_process_clob_language=>'PLSQL'
);
wwv_flow_imp_page.create_page_process(
 p_id=>911718
,p_process_sequence=>100
,p_process_point=>'AFTER_SUBMIT'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'Confirm Purchase'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'  l_pur number; l_paid number; l_net number := 0; l_i number := 0;',
'  l_pay clob;',
'begin',
'  if :P40_SUPPLIER is null or :P40_WAREHOUSE is null then',
'    apex_error.add_error(:P40_MSG,''Supplier and Warehouse are required.''); return;',
'  end if;',
'  -- compute net estimate',
'  for r in (select jt.* from json_table(nvl(:P40_CART,''[]''),''$[*]''',
'      columns (med_id number path ''$.med_id'', qty number path ''$.qty'', rate number path ''$.rate'',',
'               discount number path ''$.discount'', tax number path ''$.tax'')) jt) loop',
'    l_net := l_net + round(r.qty*nvl(r.rate,0)-nvl(r.discount,0)+nvl(r.tax,0),2);',
'  end loop;',
'  l_paid := least(nvl(:P40_PAID,0), l_net);',
'  insert into pur_header(supplier_id,branch_id,warehouse_id,pur_date,status,discount_type,',
'      discount_value,notes,created_by)',
'  values (:P40_SUPPLIER,(select branch_id from org_warehouse where warehouse_id=:P40_WAREHOUSE),',
'      :P40_WAREHOUSE,nvl(to_date(:P40_PUR_DATE,''YYYY-MM-DD''),systimestamp),''DRAFT'',',
'      nvl(:P40_DISCOUNT_TYPE,''NONE''),nvl(:P40_DISCOUNT_VALUE,0),:P40_NOTES,',
'      apharma.util_current_username) returning pur_id into l_pur;',
'  insert into pur_detail(pur_id,med_id,batch_no,expiry_date,qty,purchase_rate,discount,tax)',
'  select l_pur, jt.med_id, jt.batch_no, to_date(jt.expiry_date,''YYYY-MM-DD''), jt.qty,',
'         jt.rate, nvl(jt.discount,0), nvl(jt.tax,0)',
'    from json_table(nvl(:P40_CART,''[]''),''$[*]''',
'      columns (med_id number path ''$.med_id'', qty number path ''$.qty'', rate number path ''$.rate'',',
'               batch_no varchar2(100) path ''$.batch_no'', expiry_date varchar2(10) path ''$.expiry_date'',',
'               discount number path ''$.discount'', tax number path ''$.tax'')) jt',
'   where jt.med_id is not null and jt.qty>0;',
'  l_pay := json_array(json_object(''method'' value nvl(:P40_PAY_METHOD,''CASH''),''amount'' value l_paid));',
'  apharma.pkg_purchase.confirm_purchase(l_pur, l_pay, apharma.util_current_username);',
'  :P40_MSG := ''Purchase confirmed.'';',
'  :P40_CART := ''[]'';',
'  apex_util.redirect_url(''f?p=&APP_ID.:40:&SESSION.'');',
'exception when others then',
'  apex_error.add_error(:P40_MSG, sqlerrm); raise;',
'end;'))
,p_process_clob_language=>'PLSQL'
,p_process_when_button_id=>911717
);
wwv_flow_imp_page.create_page_button(
 p_id=>911711
,p_button_sequence=>90
,p_button_plug_id=>911703
,p_button_name=>'ADD LINE'
,p_button_static_id=>'ADD LINE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Add'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911717
,p_button_sequence=>90
,p_button_plug_id=>911692
,p_button_name=>'CONFIRM PURCHASE'
,p_button_static_id=>'CONFIRM PURCHASE'
,p_button_action=>'SUBMIT'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'Confirm'
);
end;
/
prompt PAGE 41 PURCHASES
begin
wwv_flow_imp_page.create_page(
 p_id=>41
,p_name=>'Purchases'
,p_alias=>'PURCHASES'
,p_step_title=>'Purchases'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_protection_level=>'C'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>911721
,p_plug_name=>'Purchases'
,p_plug_display_sequence=>10
,p_plug_display_point=>'BODY'
,p_plug_template=>7099079838218790610
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_SQL_REPORT'
,p_plug_source=>'select h.pur_id, h.pur_no, s.supplier_name, h.pur_date, h.status, h.net_amount, h.paid_amount, h.due_amount from pur_header h left join par_supplier s on s.supplier_id=h.supplier_id order by h.pur_id desc'
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_button(
 p_id=>911722
,p_button_sequence=>10
,p_button_plug_id=>911721
,p_button_name=>'NEW PURCHASE'
,p_button_static_id=>'NEW PURCHASE'
,p_button_action=>'REDIRECT_URL'
,p_button_template_id=>9070916158035059322
,p_button_template_options=>'#DEFAULT#'
,p_button_is_hot=>'Y'
,p_button_image_alt=>'New'
,p_button_redirect_url=>'f?p=&APP_ID.:40:&SESSION.'
);
end;
/
commit;
exit
