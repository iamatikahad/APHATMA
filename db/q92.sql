set pages 0 lines 200 feedback off heading off
select object_name, status from all_objects where owner='APHARMA' and object_type in ('PACKAGE','PACKAGE BODY') order by 1;
select procedure_name from all_procedures where owner='APHARMA' and object_name='PKG_SECURITY';
select function_name from all_functions where owner='APHARMA' and object_name in ('PKG_SECURITY','PKG_UTIL','PKG_SALES','PKG_PURCHASE','PKG_INVENTORY','PKG_FINANCE');
