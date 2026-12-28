set define off feedback on
select doc_type,period,last_value from org_doc_sequence;
select customer_code,customer_name from par_customer order by customer_id desc fetch first 5 rows only;
