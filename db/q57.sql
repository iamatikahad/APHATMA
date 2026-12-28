set serveroutput on size 100000
declare
  b bfile:=bfilename('APHARMA_DIR2','apharma_base.sql');
  c clob; amt number;
begin
  dbms_lob.createTemporary(c,true);
  dbms_lob.open(b,dbms_lob.lob_readonly);
  amt:=dbms_lob.getlength(b);
  dbms_output.put_line('bfile len='||amt);
  dbms_lob.loadFromFile(c,b,amt,1);
  dbms_lob.close(b);
  dbms_output.put_line('clob len='||dbms_lob.getlength(c));
  dbms_output.put_line('substr='||dbms_lob.substr(c,20,1));
end;
/
