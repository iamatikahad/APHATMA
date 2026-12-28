set pages 0 lines 300 feedback off heading off long 100000
select object_name, procedure_name, listagg(argument_name||' '||data_type,', ') within group (order by position) args
from all_arguments where owner='APHARMA' and object_name in ('PKG_SECURITY','PKG_SALES','PKG_PURCHASE','PKG_INVENTORY','PKG_FINANCE','PKG_UTIL')
group by object_name, procedure_name order by object_name, procedure_name;
