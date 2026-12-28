set pages 0 lines 200 feedback off heading off long 100000
select type_name, attrs, elem_type_name, len, prec, scale, elem_type_owner from all_types where owner='APEX_230200' and type_name like '%EXPORT%';
