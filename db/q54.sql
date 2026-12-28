set serveroutput on
declare
  b bfile:=bfilename('APHARMA_DIR','apharma_base.sql');
  a number;
begin
  dbms_lob.open(b,dbms_lob.lob_readonly);
  a:=dbms_lob.getlength(b);
  dbms_output.put_line('len='||a);
  dbms_lob.close(b);
end;
/
