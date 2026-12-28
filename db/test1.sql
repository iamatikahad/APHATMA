set define off verify off feedback on serveroutput on
-- test medicine
insert into MED_MST(med_code,barcode,med_name,generic_name,manufacturer_id,category_id,strength,dosage_form_id,unit_id,purchase_price,sale_price,reorder_level,created_by)
select 'NAPA500','8901000000001','Napa Extra 500mg','Paracetamol',m.manufacturer_id,c.category_id,'500mg',d.dosage_form_id,u.unit_id,2.5,5,10,'TEST'
from MED_MANUFACTURER m, MED_CATEGORY c, MED_DOSAGE_FORM d, MED_UNIT u
where m.manufacturer_name='Square Pharmaceuticals' and c.category_name='Analgesic'
  and d.dosage_form='Tablet' and u.unit_name='Strip';
insert into PAR_SUPPLIER(supplier_code,supplier_name,phone,created_by) values ('SUP001','MedSupply Ltd','01700000000','TEST');
insert into PAR_CUSTOMER(customer_code,customer_name,phone,created_by) values ('CUS001','Walk-in Customer','01800000000','TEST');
commit;
select med_id, med_name, sale_price from MED_MST;
select supplier_id from PAR_SUPPLIER;
select customer_id from PAR_CUSTOMER;
exit
