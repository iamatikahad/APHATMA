set define off verify off feedback on
--------------------------------------------------------------------------------
-- PKG_PURCHASE : purchase confirm / cancel / purchase return
--------------------------------------------------------------------------------
create or replace package PKG_PURCHASE is
    -- p_payments: JSON array [{"method":"CASH","amount":100}] optional
    procedure confirm_purchase(p_pur_id in number, p_payments in clob default null,
                               p_user in varchar2 default null);
    procedure cancel_purchase(p_pur_id in number, p_user in varchar2 default null);
    -- p_items: JSON array [{"pur_dtl_id":n,"qty":n}]
    function purchase_return(p_pur_id in number, p_items in clob,
                             p_reason in varchar2, p_refund_method in varchar2,
                             p_user in varchar2) return number;  -- pret_id
end PKG_PURCHASE;
/
create or replace package body PKG_PURCHASE is

    ------------------------------------------------------------------
    procedure confirm_purchase(p_pur_id in number, p_payments in clob default null,
                               p_user in varchar2 default null) is
        h PUR_HEADER%rowtype;
        l_total number := 0;
        l_disc  number;
        l_net   number;
        l_paid  number := 0;
        l_due   number;
        l_pay   number;
        l_je    number;
        l_lines clob;
        l_cash_cr number := 0;
        l_bank_cr number := 0;
        l_inv_acct number;
        l_ap_acct  number;
        l_cnt   number;
    begin
        select * into h from PUR_HEADER where pur_id=p_pur_id for update;
        if h.status <> 'DRAFT' then
            raise_application_error(-20300,'Purchase is not in DRAFT status');
        end if;

        select count(*) into l_cnt from PUR_DETAIL where pur_id=p_pur_id;
        if l_cnt = 0 then
            raise_application_error(-20301,'Purchase has no items');
        end if;

        -- receive stock per line + compute amounts
        for d in (select * from PUR_DETAIL where pur_id=p_pur_id) loop
            l_total := l_total + round(d.qty*d.purchase_rate - nvl(d.discount,0) + nvl(d.tax,0),2);

            PKG_INVENTORY.receive_stock(
                d.med_id, d.batch_no, d.expiry_date, d.mfg_date,
                d.purchase_rate, null, d.qty, h.warehouse_id,
                'PURCHASE','PURCHASE',p_pur_id,h.pur_no,p_user);

            update PUR_DETAIL
               set amount = round(qty*purchase_rate - nvl(discount,0) + nvl(tax,0),2)
             where pur_dtl_id = d.pur_dtl_id;
        end loop;

        -- header discount
        if h.discount_type = 'PERCENT' then
            l_disc := round(l_total * h.discount_value / 100, 2);
        elsif h.discount_type = 'FIXED' then
            l_disc := h.discount_value;
        else
            l_disc := 0;
        end if;
        l_disc := least(l_disc, l_total);           -- never negative
        l_net  := l_total - l_disc;

        -- payments (JSON array of {method, amount})
        if p_payments is not null then
            for pay in (
                select jt.method, jt.amount
                  from json_table(p_payments, '$[*]'
                       columns (method varchar2(30) path '$.method',
                                amount number path '$.amount')) jt
            ) loop
                if pay.amount is not null and pay.amount < 0 then
                    raise_application_error(-20331,'Payment amount cannot be negative');
                end if;
                if pay.amount is not null and pay.amount > 0 then
                    declare
                        l_mcode varchar2(30);
                        l_pm    varchar2(30) := pay.method;
                    begin
                        begin
                            select method_code into l_mcode
                              from FIN_PAYMENT_METHOD
                             where is_active='Y'
                               and (upper(method_code)=upper(l_pm)
                                    or upper(method_name)=upper(l_pm))
                             fetch first 1 rows only;
                        exception when no_data_found then
                            raise_application_error(-20330,'Unknown or inactive payment method: '||l_pm);
                        end;
                        insert into PAR_PAYMENT(party_type,party_id,pay_date,amount,
                                                payment_method,reference_no,ref_type,ref_id,
                                                is_refund,narration,created_by)
                        values ('S',h.supplier_id,systimestamp,pay.amount,l_mcode,
                                null,'PURCHASE',p_pur_id,'N',
                                'Purchase payment '||h.pur_no,p_user);
                        l_paid := l_paid + pay.amount;
                    end;
                end if;
            end loop;
        end if;

        if l_paid > l_net + 0.005 then
            raise_application_error(-20302,'Payments ('||l_paid||') exceed net amount ('||l_net||')');
        end if;
        l_due := l_net - l_paid;

        update PUR_HEADER
           set status='CONFIRMED', total_amount=l_total, discount_amt=l_disc,
               net_amount=l_net, paid_amount=l_paid, due_amount=l_due,
               grn_no = nvl(grn_no, PKG_UTIL.next_doc_no('PRET')),
               confirmed_by=p_user, confirmed_date=systimestamp
         where pur_id=p_pur_id;

        -- Journal: Dr Inventory(net) ; Cr AP(due) ; Cr Cash/Bank(paid)
        l_inv_acct := PKG_UTIL.gl_account('INVENTORY');
        l_ap_acct  := PKG_UTIL.gl_account('AP');

        -- build lines dynamically
        declare
            l_arr clob := '[';
            l_first boolean := true;
            procedure add_line(p_acct number, p_dr number, p_cr number, p_narr varchar2) is
            begin
                if not l_first then l_arr := l_arr || ','; end if;
                l_first := false;
                l_arr := l_arr || json_object('account_id' value p_acct,'dr' value p_dr,'cr' value p_cr,'narration' value p_narr);
            end;
        begin
            add_line(l_inv_acct, l_net, 0, 'Purchase '||h.pur_no);
            if l_due > 0.004 then
                add_line(l_ap_acct, 0, l_due, 'AP '||h.pur_no);
            end if;
            if p_payments is not null then
                for pay in (
                    select jt.method, jt.amount
                      from json_table(p_payments, '$[*]'
                           columns (method varchar2(30) path '$.method',
                                    amount number path '$.amount')) jt
                ) loop
                    if pay.amount is not null and pay.amount > 0 then
                        declare
                            l_mcode varchar2(30);
                            l_pm    varchar2(30) := pay.method;
                        begin
                            begin
                                select method_code into l_mcode
                                  from FIN_PAYMENT_METHOD
                                 where is_active='Y'
                                   and (upper(method_code)=upper(l_pm)
                                        or upper(method_name)=upper(l_pm))
                                 fetch first 1 rows only;
                            exception when no_data_found then l_mcode := null; end;
                            add_line(PKG_UTIL.gl_account_for_method(nvl(l_mcode,l_pm)), 0, pay.amount,
                                     'Paid '||nvl(l_mcode,l_pm)||' '||h.pur_no);
                        end;
                    end if;
                end loop;
            end if;
            l_arr := l_arr || ']';
            l_lines := l_arr;
        end;

        l_je := PKG_FINANCE.post_journal(systimestamp,'Purchase '||h.pur_no,
                                         'PURCHASE',p_pur_id,h.pur_no,l_lines,p_user);

        PKG_UTIL.audit('CONFIRM','PURCHASE','PUR_HEADER',p_pur_id,h.pur_no||' net='||l_net);
    exception when others then
        raise;
    end confirm_purchase;

    ------------------------------------------------------------------
    procedure cancel_purchase(p_pur_id in number, p_user in varchar2 default null) is
        h PUR_HEADER%rowtype;
        l_cnt number;
    begin
        select * into h from PUR_HEADER where pur_id=p_pur_id for update;
        if h.status <> 'CONFIRMED' then
            raise_application_error(-20310,'Only CONFIRMED purchases can be cancelled');
        end if;
        if nvl(h.paid_amount,0) > 0 then
            raise_application_error(-20311,'Cannot cancel: payments exist. Settle payments first.');
        end if;

        -- check no sales consumed from these batches would break? stock issue may
        -- still succeed since issue only checks current qty; removing purchase
        -- stock could drive batches negative if sold. We remove exactly purchased qty.
        for d in (select * from PUR_DETAIL where pur_id=p_pur_id) loop
            declare
                l_batch_id number;
                l_bal number;
            begin
                select batch_id into l_batch_id from INV_BATCH
                 where med_id=d.med_id and batch_no=d.batch_no;
                update INV_STOCK set qty_on_hand = qty_on_hand - d.qty,
                       updated_date=systimestamp
                 where warehouse_id=h.warehouse_id and batch_id=l_batch_id
                   and qty_on_hand >= d.qty;
                if sql%rowcount = 0 then
                    raise_application_error(-20312,'Cannot cancel: stock already consumed for med #'||d.med_id||' batch '||d.batch_no);
                end if;
                select qty_on_hand into l_bal from INV_STOCK
                 where warehouse_id=h.warehouse_id and batch_id=l_batch_id;
                insert into INV_LEDGER(trans_date,trans_type,ref_type,ref_id,ref_no,med_id,
                                       batch_id,warehouse_id,qty,rate,balance_qty,created_by)
                values (systimestamp,'PURCHASE_RETURN','PURCHASE_CANCEL',p_pur_id,h.pur_no,
                        d.med_id,l_batch_id,h.warehouse_id,-d.qty,d.purchase_rate,l_bal,p_user);
            end;
        end loop;

        -- reverse journal entries for this purchase
        for j in (select je_id from FIN_JOURNAL_H where ref_type='PURCHASE' and ref_id=p_pur_id and status='POSTED') loop
            PKG_FINANCE.reverse_journal(j.je_id, p_user, 'Purchase cancelled');
        end loop;

        -- remove supplier payments (none allowed anyway)
        delete from PAR_PAYMENT where ref_type='PURCHASE' and ref_id=p_pur_id;

        update PUR_HEADER set status='CANCELLED', cancelled_by=p_user, cancelled_date=systimestamp
         where pur_id=p_pur_id;
        PKG_UTIL.audit('CANCEL','PURCHASE','PUR_HEADER',p_pur_id,h.pur_no);
    end cancel_purchase;

    ------------------------------------------------------------------
    function purchase_return(p_pur_id in number, p_items in clob,
                             p_reason in varchar2, p_refund_method in varchar2,
                             p_user in varchar2) return number is
        h PUR_HEADER%rowtype;
        l_pret_id number;
        l_pret_no varchar2(40);
        l_total number := 0;
        l_cash  number := 0;
        l_prior_ret number;
        l_effective_bill number;
        l_overpaid number;
        l_lines clob;
        l_arr clob := '[';
        l_first boolean := true;
        procedure add_line(p_acct number, p_dr number, p_cr number, p_narr varchar2) is
        begin
            if not l_first then l_arr := l_arr || ','; end if;
            l_first := false;
            l_arr := l_arr || json_object('account_id' value p_acct,'dr' value p_dr,'cr' value p_cr,'narration' value p_narr);
        end;
    begin
        select * into h from PUR_HEADER where pur_id=p_pur_id;
        if h.status <> 'CONFIRMED' then
            raise_application_error(-20320,'Purchase is not CONFIRMED');
        end if;

        l_pret_no := PKG_UTIL.next_doc_no('PRET');
        insert into PUR_RETURN_H(pret_no,pur_id,supplier_id,branch_id,warehouse_id,
                                 total_amount,reason,created_by)
        values (l_pret_no,p_pur_id,h.supplier_id,h.branch_id,h.warehouse_id,0,p_reason,p_user)
        returning pret_id into l_pret_id;

        for it in (
            select jt.pur_dtl_id, jt.qty from json_table(p_items,'$[*]'
                columns (pur_dtl_id number path '$.pur_dtl_id', qty number path '$.qty')) jt
        ) loop
            declare
                d PUR_DETAIL%rowtype;
                l_batch_id number;
                l_already number;
                l_rate number;
                l_amt number;
            begin
                select * into d from PUR_DETAIL where pur_dtl_id=it.pur_dtl_id and pur_id=p_pur_id;
                if d.pur_dtl_id is null then
                    raise_application_error(-20321,'Invalid purchase line '||it.pur_dtl_id);
                end if;
                select nvl(sum(rd.qty),0) into l_already
                  from PUR_RETURN_D rd join PUR_RETURN_H rh on rh.pret_id=rd.pret_id
                 where rd.pur_dtl_id = it.pur_dtl_id and rh.status='CONFIRMED';
                if it.qty <= 0 or it.qty > d.qty - l_already + 0.0001 then
                    raise_application_error(-20322,'Return qty exceeds purchased qty for line '||it.pur_dtl_id);
                end if;
                select batch_id, purchase_rate into l_batch_id, l_rate
                  from INV_BATCH where med_id=d.med_id and batch_no=d.batch_no;
                l_amt := round(it.qty * nvl(l_rate,d.purchase_rate),2);
                l_total := l_total + l_amt;

                insert into PUR_RETURN_D(pret_id,pur_dtl_id,med_id,batch_id,qty,rate,amount)
                values (l_pret_id,it.pur_dtl_id,d.med_id,l_batch_id,it.qty,nvl(l_rate,d.purchase_rate),l_amt);

                -- stock out from that specific batch
                PKG_INVENTORY.issue_batch_stock(l_batch_id,h.warehouse_id,it.qty,
                    'PURCHASE_RETURN','PURCHASE_RETURN',l_pret_id,l_pret_no,p_user);
            end;
        end loop;

        if l_total <= 0 then
            raise_application_error(-20323,'Nothing to return');
        end if;

        -- cash-back portion = overpaid amount (only CASH/BANK methods settle cash)
        select nvl(sum(total_amount),0) into l_prior_ret
          from PUR_RETURN_H where pur_id=p_pur_id and status='CONFIRMED' and pret_id<>l_pret_id;
        l_effective_bill := h.net_amount - l_prior_ret - l_total;
        l_overpaid := greatest(0, h.paid_amount - l_effective_bill);
        if upper(nvl(p_refund_method,'CREDIT')) in ('CASH','BANK') then
            l_cash := least(l_total, l_overpaid);
        else
            l_cash := 0;
        end if;

        update PUR_RETURN_H set total_amount=l_total, cash_amount=l_cash where pret_id=l_pret_id;

        -- supplier credit row for cash received back
        if h.supplier_id is not null and l_cash > 0 then
            insert into PAR_PAYMENT(party_type,party_id,pay_date,amount,payment_method,
                                    ref_type,ref_id,is_refund,narration,created_by)
            values ('S',h.supplier_id,systimestamp,l_cash,p_refund_method,
                    'PURCHASE_RETURN',l_pret_id,'Y',
                    'Cash refund purchase return '||l_pret_no,p_user);
        end if;

        -- JE: Dr AP(total) Cr Inventory(total); Dr Cash(cash) Cr AP(cash)
        add_line(PKG_UTIL.gl_account('AP'), l_total, 0, 'Purchase return '||l_pret_no);
        add_line(PKG_UTIL.gl_account('INVENTORY'), 0, l_total, 'Purchase return '||l_pret_no);
        l_arr := l_arr || ']'; l_lines := l_arr;
        declare l_j number; begin l_j := PKG_FINANCE.post_journal(systimestamp,'Purchase return '||l_pret_no,
                                 'PURCHASE_RETURN',l_pret_id,l_pret_no,l_lines,p_user); end;
        if l_cash > 0 then
            declare l_arr2 clob; begin
                l_arr2 := '[' ||
                    json_object('account_id' value PKG_UTIL.gl_account_for_method(p_refund_method),'dr' value l_cash,'cr' value 0,'narration' value 'Refund received '||l_pret_no) || ',' ||
                    json_object('account_id' value PKG_UTIL.gl_account('AP'),'dr' value 0,'cr' value l_cash,'narration' value 'Refund settles AP '||l_pret_no) || ']';
                declare l_j2 number; begin l_j2 := PKG_FINANCE.post_journal(systimestamp,'Purchase return cash '||l_pret_no,
                                         'PURCHASE_RETURN',l_pret_id,l_pret_no,l_arr2,p_user); end;
            end;
        end if;

        PKG_UTIL.audit('CREATE','PURCHASE','PUR_RETURN_H',l_pret_id,l_pret_no||' total='||l_total);
        return l_pret_id;
    exception when others then raise; end purchase_return;

end PKG_PURCHASE;
/
