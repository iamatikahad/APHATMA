set serveroutput on size 100000 define off feedback off verify off sqlprefix off pages 0 lines 400
begin
  apex_230200.wwv_flow.g_flow_id := 100;
  apex_230200.wwv_flow_security.g_security_group_id := 1600983178250910;
  apex_230200.wwv_flow_imp.set_version('2023.10.31','23.2.0');
end;
/
prompt PAGE 2 DASHBOARD
begin
wwv_flow_imp_page.create_page(
 p_id=>2
,p_name=>'Dashboard'
,p_alias=>'DASHBOARD'
,p_step_title=>'Dashboard'
,p_step_template=>9070909157481059304
,p_page_template_options=>'#DEFAULT#'
,p_nav_list_template_options=>'#DEFAULT#'
,p_reload_on_submit=>'A'
,p_warn_on_unsaved_changes=>'N'
,p_autocomplete_on_off=>'ON'
,p_protection_level=>'C'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>910011
,p_plug_name=>'Dashboard'
,p_plug_display_sequence=>10
,p_plug_display_point=>'BODY'
,p_plug_template=>9070912133526059312
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_PLSQL'
,p_plug_source=>wwv_flow_string.join(wwv_flow_t_varchar2(
'declare',
'  function kpi(p_label varchar2, p_val number) return varchar2 is',
'  begin',
'    return ''<div class="t-Card" style="display:inline-block;min-width:180px;margin:4px;padding:12px"><div style="font-size:12px;color:#666">''||p_label||''</div><div style="font-size:22px;font-weight:bold">''||to_char(nvl(p_val,0),''FM999,999,990.00'')||''</div></div>'';',
'  end;',
'  l_today date := trunc(systimestamp);',
'  l_sales number; l_purch number; l_exp number; l_profit number;',
'  l_invval number; l_low number; l_expd number; l_near number;',
'  l_custdue number; l_supdue number;',
'begin',
'  select nvl(sum(net_amount),0) into l_sales from sal_header',
'   where status=''CONFIRMED'' and trunc(sale_date)=l_today;',
'  select nvl(sum(net_amount),0) into l_purch from pur_header',
'   where status=''CONFIRMED'' and trunc(pur_date)=l_today;',
'  select nvl(sum(amount),0) into l_exp from fin_expense where trunc(exp_date)=l_today;',
'  select nvl(sum(h.net_amount),0) - nvl((',
'    select sum(d.qty*nvl(b.purchase_rate,0)) from sal_detail d',
'    join sal_header h2 on h2.sal_id=d.sal_id join inv_batch b on b.batch_id=d.batch_id',
'    where h2.status=''CONFIRMED'' and trunc(h2.sale_date)=l_today),0) into l_profit',
'    from sal_header h where h.status=''CONFIRMED'' and trunc(h.sale_date)=l_today;',
'  select nvl(sum(qty_on_hand*purchase_rate),0) into l_invval',
'    from inv_stock s join inv_batch b on b.batch_id=s.batch_id;',
'  select count(distinct m.med_id) into l_low from med_mst m',
'   where m.status=''A'' and m.reorder_level>0 and',
'     (select nvl(sum(s.qty_on_hand),0) from inv_stock s join inv_batch b on b.batch_id=s.batch_id where b.med_id=m.med_id) <= m.reorder_level;',
'  select count(*) into l_expd from inv_batch b join inv_stock s on s.batch_id=b.batch_id',
'   where b.expiry_date < l_today and s.qty_on_hand>0;',
'  select count(*) into l_near from inv_batch b join inv_stock s on s.batch_id=b.batch_id',
'   where b.expiry_date between l_today and l_today+apharma.pkg_util.near_expiry_days() and s.qty_on_hand>0;',
'  select nvl(sum(due_amount),0) into l_custdue from sal_header where status=''CONFIRMED'' and due_amount>0;',
'  select nvl(sum(due_amount),0) into l_supdue from pur_header where status=''CONFIRMED'' and due_amount>0;',
'  sys.htp.p(''<div class="t-Card-wrap">'');',
'  sys.htp.p(kpi(''Sales Today'',l_sales,''''));',
'  sys.htp.p(kpi(''Purchases Today'',l_purch));',
'  sys.htp.p(kpi(''Profit Today'',l_profit));',
'  sys.htp.p(kpi(''Expenses Today'',l_exp));',
'  sys.htp.p(kpi(''Inventory Value'',l_invval));',
'  sys.htp.p(kpi(''Low Stock Items'',l_low));',
'  sys.htp.p(kpi(''Expired Batches'',l_expd));',
'  sys.htp.p(kpi(''Near Expiry'',l_near));',
'  sys.htp.p(kpi(''Customer Dues'',l_custdue));',
'  sys.htp.p(kpi(''Supplier Payable'',l_supdue));',
'  sys.htp.p(''</div>'');',
'  -- charts: last 14 days sales bar chart (CSS)',
'  sys.htp.p(''<div class="t-Card"><div class="t-Card-body"><h3>Sales - Last 14 Days</h3><div style="display:flex;align-items:flex-end;gap:6px;height:180px">'');',
'  for r in (select trunc(sale_date) d, sum(net_amount) v from sal_header',
'            where status=''CONFIRMED'' and sale_date>=l_today-13 group by trunc(sale_date) order by 1) loop',
'    sys.htp.p(''<div style="flex:1;text-align:center"><div style="height:''||greatest(4,round(r.v/20))||''px;background:#0b5ed7;width:100%"></div><div style="font-size:10px">''||to_char(r.d,''dd'')||''</div></div>'');',
'  end loop;',
'  sys.htp.p(''</div></div></div>'');',
'  -- weekly/monthly',
'  sys.htp.p(''<div class="t-Card"><div class="t-Card-body"><h3>Sales Summary</h3><table class="t-Report-report"><tr><th>This Week</th><td>''||',
'    (select nvl(to_char(sum(net_amount),''FM999,999,990.00''),''0'') from sal_header where status=''CONFIRMED'' and sale_date>=trunc(systimestamp,''IW''))||',
'    ''</td></tr><tr><th>This Month</th><td>''||',
'    (select nvl(to_char(sum(net_amount),''FM999,999,990.00''),''0'') from sal_header where status=''CONFIRMED'' and trunc(sale_date,''MM'')=trunc(systimestamp,''MM''))||',
'    ''</td></tr><tr><th>All Time</th><td>''||',
'    (select nvl(to_char(sum(net_amount),''FM999,999,990.00''),''0'') from sal_header where status=''CONFIRMED'')||''</td></tr></table></div></div>'');',
'end;'))
,p_function_body_language=>'PLSQL'
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>910012
,p_plug_name=>'Low Stock Medicines'
,p_plug_display_sequence=>20
,p_plug_display_point=>'BODY'
,p_plug_template=>7099079838218790610
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_SQL_REPORT'
,p_plug_source=>'select m.med_code, m.med_name, m.strength, s.warehouse_id, nvl(sum(s.qty_on_hand),0) stock, m.reorder_level
from med_mst m join inv_batch b on b.med_id=m.med_id join inv_stock s on s.batch_id=b.batch_id
where m.status=''A'' group by m.med_code,m.med_name,m.strength,m.reorder_level,s.warehouse_id,m.med_id
having nvl(sum(s.qty_on_hand),0) <= m.reorder_level order by 6'
,p_translate_title=>'N'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>910013
,p_plug_name=>'Expiry Alerts'
,p_plug_display_sequence=>30
,p_plug_display_point=>'BODY'
,p_plug_template=>7099079838218790610
,p_region_template_options=>'#DEFAULT#'
,p_component_template_options=>'#DEFAULT#'
,p_plug_source_type=>'NATIVE_SQL_REPORT'
,p_plug_source=>'select b.batch_no, m.med_name, b.expiry_date, s.qty_on_hand,
 case when b.expiry_date < trunc(systimestamp) then ''EXPIRED''
      when b.expiry_date <= trunc(systimestamp)+apharma.pkg_util.near_expiry_days() then ''NEAR EXPIRY'' else '''' end status
from inv_batch b join med_mst m on m.med_id=b.med_id join inv_stock s on s.batch_id=b.batch_id
where s.qty_on_hand>0 and b.expiry_date <= trunc(systimestamp)+apharma.pkg_util.near_expiry_days()
order by b.expiry_date'
,p_translate_title=>'N'
);
end;
/
commit;
exit
