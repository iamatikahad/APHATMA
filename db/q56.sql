set serveroutput on
create or replace directory APHARMA_DIR2 as 'C:\Windows\Temp';
grant read on directory APHARMA_DIR2 to APHARMA;
declare
  b bfile:=bfilename('APHARMA_DIR2','testfile.txt');
  a number;
begin
  dbms_lob.open(b,dbms_lob.lob_readonly);
  a:=dbms_lob.getlength(b);
  dbms_output.put_line('len='||a);
  dbms_lob.close(b);
end;
/
