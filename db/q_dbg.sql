set define off feedback on
select apharma.pkg_util.next_doc_no('CUST') from dual;
insert into par_customer(customer_code,customer_name) values('CUST-TEST-1','DbgCust3');
commit;
