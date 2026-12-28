show sqlprefix
set sqlprefix off
begin
  dbms_output.put_line('line1
#HASH line
line3 end');
end;
/
exit
