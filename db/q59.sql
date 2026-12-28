set serveroutput on size 100000
declare
  b bfile:=bfilename('APHARMA_DIR2','apharma_base.sql');
  c clob;
  buf varchar2(8000);
  amt number; off number:=1; n number;
begin
  dbms_lob.createTemporary(c,true);
  dbms_lob.open(b,dbms_lob.lob_readonly);
  amt:=dbms_lob.getlength(b);
  dbms_output.put_line('file len='||amt);
  while off<=amt loop
    n:=least(8000, amt-off+1);
    dbms_lob.read(b,n,off,buf);
    dbms_lob.writeappend(c, n, buf);
    off:=off+n;
  end loop;
  dbms_lob.close(b);
  dbms_output.put_line('clob len='||dbms_lob.getlength(c));
  dbms_output.put_line('substr='||dbms_lob.substr(c,40,1));
end;
/
