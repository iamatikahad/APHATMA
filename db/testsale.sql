set define off verify off feedback on serveroutput on
declare
  l_json clob;
  l_res varchar2(4000);
begin
  l_json := '{"branch_id":3,"warehouse_id":3,"customer_id":1,"cashier_id":null,
    "discount_type":"PERCENT","discount_value":10,
    "items":[{"med_id":1,"qty":5,"rate":5}],
    "payments":[{"method":"CASH","amount":100}]}';
  l_res := PKG_SALES.post_sale(l_json,'TEST');
  commit;
  dbms_output.put_line('SALE: '||l_res);
exception when others then
  dbms_output.put_line('ERR: '||sqlerrm); rollback;
end;
/
select sal_id, inv_no, status, subtotal, discount_type, discount_value, discount_amt, net_amount, paid_amount, change_amount, due_amount from SAL_HEADER;
select qty_on_hand from INV_STOCK s join INV_BATCH b on b.batch_id=s.batch_id join MED_MST m on m.med_id=b.med_id where m.med_code='NAPA500';
exit
