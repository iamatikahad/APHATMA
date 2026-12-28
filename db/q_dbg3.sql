set define off feedback on
select customer_id,customer_name from par_customer where status='A'
  and regexp_replace(phone,'[^0-9]','')='01700000000'
order by customer_id fetch first 1 rows only;
