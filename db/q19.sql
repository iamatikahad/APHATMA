set pages 0 lines 200 feedback off heading off long 100000
select name, type, line, substr(text,1,140) from all_source where owner='APEX_230200' and text like '%g_id_offset%' order by name, line;
