set pages 0 lines 200 feedback off heading off long 100000
select owner, type_name, typecode, attrs from all_types where type_name like '%EXPORT%' order by owner, type_name;
