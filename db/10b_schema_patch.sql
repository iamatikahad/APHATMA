--------------------------------------------------------------------------------
-- Patch for already-created schema: PAR_PAYMENT.is_refund, return cash_amount,
-- updated V_PARTY_BALANCE
--------------------------------------------------------------------------------
alter table PAR_PAYMENT add (is_refund varchar2(1) default 'N' not null);
alter table PAR_PAYMENT add constraint ck_parpay_refund check (is_refund in ('Y','N'));

alter table SAL_RETURN_H add (cash_amount number(15,2) default 0 not null);
alter table PUR_RETURN_H add (cash_amount number(15,2) default 0 not null);
alter table PUR_RETURN_D add (pur_dtl_id number(10) references PUR_DETAIL(pur_dtl_id));

create or replace view V_PARTY_BALANCE as
select 'C' as party_type, c.customer_id as party_id, c.customer_name as party_name, c.phone,
       c.opening_balance
       + nvl((select sum(h.net_amount) from SAL_HEADER h where h.customer_id=c.customer_id and h.status='CONFIRMED'),0)
       - nvl((select sum(r.total_amount) from SAL_RETURN_H r join SAL_HEADER h on h.sal_id=r.sal_id
              where h.customer_id=c.customer_id and r.status='CONFIRMED'),0)
       - nvl((select sum(h.paid_amount - h.change_amount) from SAL_HEADER h where h.customer_id=c.customer_id and h.status='CONFIRMED'),0)
       + nvl((select sum(p.amount) from PAR_PAYMENT p where p.party_type='C' and p.party_id=c.customer_id and p.is_refund='Y'),0)
       - nvl((select sum(p.amount) from PAR_PAYMENT p where p.party_type='C' and p.party_id=c.customer_id and p.is_refund='N'),0) as balance
from PAR_CUSTOMER c
union all
select 'S', s.supplier_id, s.supplier_name, s.phone,
       s.opening_balance
       + nvl((select sum(h.net_amount) from PUR_HEADER h where h.supplier_id=s.supplier_id and h.status='CONFIRMED'),0)
       - nvl((select sum(r.total_amount) from PUR_RETURN_H r join PUR_HEADER h on h.pur_id=r.pur_id
              where h.supplier_id=s.supplier_id and r.status='CONFIRMED'),0)
       + nvl((select sum(p.amount) from PAR_PAYMENT p where p.party_type='S' and p.party_id=s.supplier_id and p.is_refund='Y'),0)
       - nvl((select sum(p.amount) from PAR_PAYMENT p where p.party_type='S' and p.party_id=s.supplier_id and p.is_refund='N'),0) as balance
from PAR_SUPPLIER s;
commit;
