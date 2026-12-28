set serveroutput on size 100000 define off feedback off verify off sqlprefix off pages 0 lines 300
begin
  apex_230200.wwv_flow.g_flow_id := 100;
  apex_230200.wwv_flow_security.g_security_group_id := 1600983178250910;
  apex_230200.wwv_flow_imp.set_version('2023.10.31','23.2.0');
end;
/
begin
wwv_flow_imp_page.create_page(
 p_id=>999
,p_name=>'ZZ TEST PAGE'
,p_alias=>'ZZ-TEST'
,p_step_title=>'ZZ Test'
,p_page_template_options=>'#DEFAULT#'
,p_step_template=>9070909157481059304
);
wwv_flow_imp_page.create_page_plug(
 p_id=>900001
,p_plug_name=>'Test Region'
,p_plug_template=>9070912133526059312
,p_plug_display_sequence=>10
,p_plug_display_point=>'REGION_POSITION_02'
,p_plug_source=>'select 1 x from dual'
,p_plug_source_type=>'NATIVE_REPORT'
);
end;
/
commit;
