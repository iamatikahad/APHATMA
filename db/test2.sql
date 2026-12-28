set define off verify off feedback on serveroutput on
declare
  l_pur number; l_wh number; l_branch number; l_med number; l_sup number;
begin
  select pur_id into l_pur from PUR_HEADER where pur_no='TEST-PUR-1';
  select med_id into l_med from MED_MST where med_code='NAPA500';
  select warehouse_id into l_wh from ORG_WAREHOUSE where warehouse_code='WH01';
  select branch_id into l_branch from ORG_BRANCH where branch_code='BR01';
  PKG_PURCHASE.confirm_purchase(l_pur,'[{"method":"CASH","amount":100}]','TEST');
  commit;
  dbms_output.put_line('purchase confirmed');
exception when others then
  dbms_output.put_line('ERR: '||sqlerrm); rollback;
end;
/
select pur_no,status,total_amount,net_amount,paid_amount,due_amount from PUR_HEADER;
select s.qty_on_hand from INV_STOCK s join INV_BATCH b on b.batch_id=s.batch_id join MED_MST m on m.med_id=b.med_id where m.med_code='NAPA500';
exit
