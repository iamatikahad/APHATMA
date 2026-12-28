set serveroutput on size 100000 long 1000000 longchunksize 1000000 feedback off verify off define off pages 0 lines 500 trimspool on
set sqlprefix off
spool C:\Windows\Temp\exp4700_raw.txt
select apex_230200.wwv_flow_utilities.export_application_to_clob(4700,'N','N','N','N','N') from dual;
spool off
exit
