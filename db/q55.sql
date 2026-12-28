set serveroutput on
declare
  b bfile;
  a number;
begin
  b:=bfilename('APHARMA_DIR','testfile.txt');
  dbms_lob.open(b,dbms_lob.lob_readonly);
  a:=dbms_lob.getlength(b);
  dbms_output.put_line('len='||a);
  dbms_lob.close(b);
end;
/
