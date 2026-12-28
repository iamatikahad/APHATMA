set serveroutput on pages 0 lines 200 feedback off heading off define off
declare
  v_sql varchar2(4000);
  v_cnt number;
begin
  for t in (select table_name from all_tables where owner='APEX_230200'
            and exists (select 1 from all_tab_columns c where c.owner='APEX_230200'
                        and c.table_name=all_tables.table_name and c.column_name='FLOW_ID')
            order by table_name) loop
    begin
      v_sql := 'delete from apex_230200."'||t.table_name||'" where flow_id = 100';
      execute immediate v_sql;
      v_cnt := sql%rowcount;
      if v_cnt>0 then dbms_output.put_line(t.table_name||': '||v_cnt); end if;
    exception when others then dbms_output.put_line('skip '||t.table_name||' '||sqlerrm); end;
  end loop;
  delete from apex_230200.wwv_flows where id=100;
  dbms_output.put_line('flows deleted: '||sql%rowcount);
  commit;
end;
/
