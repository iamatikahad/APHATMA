set pages 0 lines 200 feedback off heading off long 100000
select owner, type_name, typecode, attrs, elem_type_name from all_types where type_name like '%EXPORT%' and owner in ('APEX_230200','PUBLIC','APEX_230200'.upper) order by owner, type_name;
