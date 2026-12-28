set pages 0 lines 200 feedback off heading off
select table_name, listagg(column_name,', ') within group (order by column_id) cols
from all_tab_columns where owner='APHARMA' and table_name in (
'MED_MST','FIN_EXPENSE_CATEGORY','FIN_JOURNAL_H','FIN_JOURNAL_D','INV_ADJUST_H','INV_ADJUST_D',
'INV_TRANSFER_H','INV_TRANSFER_D','ORG_DOC_SEQUENCE','SAL_DETAIL','PUR_DETAIL','SEC_PERMISSION','SEC_ROLE_PERMISSION','AUD_LOG')
group by table_name order by table_name;
