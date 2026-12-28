set pages 0 lines 400 feedback off heading off long 100000
select package_name, object_name, listagg(argument_name||' '||data_type,', ') within group (order by position) args
from all_arguments where owner='APHARMA' and package_name in ('PKG_SECURITY','PKG_SALES','PKG_PURCHASE','PKG_INVENTORY','PKG_FINANCE','PKG_UTIL')
group by package_name, object_name order by package_name, object_name;
