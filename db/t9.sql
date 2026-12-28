set serveroutput on size 1000000
set define off feedback off verify off echo off heading off pages 0 lines 500
whenever sqlerror continue
begin
  dbms_output.put_line(wwv_flow_string.join(wwv_flow_t_varchar2('a','b')));
end;
/
begin
  wwv_flow_imp_shared.create_plug_template(
    p_id=>wwv_flow_imp.id(1),
    p_layout=>'TABLE',
    p_template=>wwv_flow_string.join(wwv_flow_t_varchar2('<div>','x','</div>')),
    p_page_plug_template_name=>'TESTX',
    p_internal_name=>'TESTX',
    p_translate_this_template=>'N'
  );
  dbms_output.put_line('create_plug_template OK');
exception when others then dbms_output.put_line('ERR '||sqlerrm); end;
/
