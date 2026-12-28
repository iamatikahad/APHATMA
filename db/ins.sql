set define off verify off feedback on
insert into PUR_DETAIL(pur_id,med_id,batch_no,expiry_date,qty,purchase_rate,amount)
select h.pur_id, m.med_id,'B001',date '2027-12-31',100,2.5,250
from PUR_HEADER h, MED_MST m where h.pur_no='TEST-PUR-1' and m.med_code='NAPA500';
commit;
select * from PUR_DETAIL;
exit
