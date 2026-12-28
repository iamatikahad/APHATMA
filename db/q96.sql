set pages 0 lines 200 feedback off heading off
select table_name, listagg(column_name,', ') within group (order by column_id) cols
from all_tab_columns where owner='APHARMA' and table_name in (
'MED_MEDICINE','MED_GENERIC','SEC_ROLE_PERM','SEC_AUDIT_LOG','FIN_JE_HEADER','FIN_JE_LINE',
'INV_ADJUSTMENT','INV_ADJUSTMENT_D','INV_TRANSFER_H','INV_TRANSFER_D','ORG_INVOICE_SERIES','PAR_OPENING','SAL_LINE','PUR_LINE')
group by table_name order by table_name;
