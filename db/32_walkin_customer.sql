set define off feedback on verify off
-- Walk-in customer info captured at POS (free text, no master record required)
alter table SAL_HEADER add (cust_name varchar2(300), cust_phone varchar2(50));
create index idx_sal_cust_phone on SAL_HEADER(cust_phone);
commit;
