set define off verify off feedback on
--------------------------------------------------------------------------------
-- PKG_SALES : POS sale posting, cancel, sales return
--------------------------------------------------------------------------------
create or replace package PKG_SALES is
    -- p_payload JSON:
    -- {"branch_id":n,"warehouse_id":n,"customer_id":n,"cashier_id":n,
    --  "discount_type":"NONE|PERCENT|FIXED","discount_value":n,"notes":"...",
    --  "items":[{"med_id":n,"qty":n,"rate":n}],
    --  "payments":[{"method":"CASH","amount":n}]}
    -- returns inv_no
    function post_sale(p_payload in clob, p_user in varchar2) return varchar2;

    procedure cancel_sale(p_sal_id in number, p_user in varchar2, p_reason in varchar2 default null);

    -- p_items JSON: [{"sal_dtl_id":n,"qty":n}]
    function sales_return(p_sal_id in number, p_items in clob,
                          p_refund_method in varchar2, p_reason in varchar2,
                          p_user in varchar2) return number;  -- sret_id
end PKG_SALES;
/
create or replace package body PKG_SALES is

    ------------------------------------------------------------------
    function post_sale(p_payload in clob, p_user in varchar2) return varchar2 is
        l_branch    number;
        l_wh        number;
        l_cust      number;
        l_cashier   number;
        l_d_type    varchar2(10);
        l_d_value   number;
        l_notes     varchar2(1000);
        l_cust_name varchar2(300);
        l_cust_phone varchar2(50);
        l_subtotal  number := 0;
        l_disc_amt  number := 0;
        l_net       number;
        l_paid      number := 0;
        l_change    number := 0;
        l_due       number := 0;
        l_cogs      number := 0;
        l_sal_id    number;
        l_inv_no    varchar2(40);
        l_item_cnt  number := 0;
        l_lines     clob;
        l_arr       clob := '[';
        l_first     boolean := true;

        type t_pay_rec is record(method varchar2(30), amount number, acct number);
        type t_pay_tab is table of t_pay_rec;
        l_pays t_pay_tab := t_pay_tab();

        procedure add_line(p_acct number, p_dr number, p_cr number, p_narr varchar2) is
        begin
            if not l_first then l_arr := l_arr || ','; end if;
            l_first := false;
            l_arr := l_arr || json_object('account_id' value p_acct,'dr' value p_dr,'cr' value p_cr,'narration' value p_narr);
        end;

    begin
        -- header fields
        select jt.branch_id, jt.warehouse_id, jt.customer_id, jt.cashier_id,
               jt.discount_type, jt.discount_value, jt.notes,
               jt.cust_name, jt.cust_phone
          into l_branch, l_wh, l_cust, l_cashier, l_d_type, l_d_value, l_notes,
               l_cust_name, l_cust_phone
          from json_table(p_payload,'$'
               columns (branch_id number path '$.branch_id',
                        warehouse_id number path '$.warehouse_id',
                        customer_id number path '$.customer_id',
                        cashier_id number path '$.cashier_id',
                        discount_type varchar2(10) path '$.discount_type',
                        discount_value number path '$.discount_value',
                        notes varchar2(1000) path '$.notes',
                        cust_name varchar2(300) path '$.customer_name',
                        cust_phone varchar2(50) path '$.customer_phone')) jt;

        l_d_type  := upper(nvl(l_d_type,'NONE'));
        if l_d_type not in ('NONE','PERCENT','FIXED') then l_d_type := 'NONE'; end if;
        l_d_value := nvl(l_d_value,0);

        if l_branch is null or l_wh is null then
            raise_application_error(-20400,'Branch and warehouse are required');
        end if;

        -- validate items exist
        select count(*) into l_item_cnt
          from json_table(p_payload,'$.items[*]'
               columns (med_id number path '$.med_id', qty number path '$.qty')) jt
         where jt.med_id is not null and jt.qty > 0;
        if l_item_cnt = 0 then
            raise_application_error(-20401,'Sale has no items');
        end if;

        l_inv_no := PKG_UTIL.next_doc_no('SALE');

        insert into SAL_HEADER(inv_no,branch_id,warehouse_id,customer_id,cashier_id,
                               sale_date,status,discount_type,discount_value,notes,
                               cust_name,cust_phone,created_by)
        values (l_inv_no,l_branch,l_wh,l_cust,l_cashier,systimestamp,'DRAFT',
                l_d_type,l_d_value,l_notes,l_cust_name,l_cust_phone,p_user)
        returning sal_id into l_sal_id;

        -- lines: price, amounts, FEFO stock issue
        for it in (
            select jt.med_id, jt.qty, jt.rate
              from json_table(p_payload,'$.items[*]'
                   columns (med_id number path '$.med_id',
                            qty number path '$.qty',
                            rate number path '$.rate')) jt
             where jt.med_id is not null and jt.qty > 0
        ) loop
            declare
                l_med MED_MST%rowtype;
                l_rate number;
                l_amt  number;
                l_alloc PKG_INVENTORY.t_alloc_tab;
            begin
                select * into l_med from MED_MST where med_id=it.med_id and status='A';
                if l_med.med_id is null then
                    raise_application_error(-20402,'Medicine #'||it.med_id||' not found or inactive');
                end if;
                l_rate := nvl(it.rate, l_med.sale_price);
                if l_rate < 0 then l_rate := 0; end if;
                l_amt  := round(it.qty * l_rate, 2);
                l_subtotal := l_subtotal + l_amt;

                l_alloc := PKG_INVENTORY.issue_stock(it.med_id, l_wh, it.qty,
                                                     'SALE','SALE',l_sal_id,l_inv_no,p_user);
                for i in 1..l_alloc.count loop
                    l_cogs := l_cogs + round(l_alloc(i).qty * nvl(l_alloc(i).rate,0),2);
                    insert into SAL_DETAIL(sal_id,med_id,batch_id,batch_no,expiry_date,
                                           qty,rate,amount)
                    values (l_sal_id,it.med_id,l_alloc(i).batch_id,l_alloc(i).batch_no,
                            l_alloc(i).expiry_date,l_alloc(i).qty,l_rate,
                            round(l_alloc(i).qty*l_rate,2));
                end loop;
            end;
        end loop;

        -- discount
        if l_d_type = 'PERCENT' then
            l_disc_amt := round(l_subtotal * l_d_value / 100, 2);
        elsif l_d_type = 'FIXED' then
            l_disc_amt := l_d_value;
        else
            l_disc_amt := 0;
        end if;
        l_disc_amt := least(l_disc_amt, l_subtotal);   -- never negative payable
        l_net := l_subtotal - l_disc_amt;

        -- payments: validate + normalize against FIN_PAYMENT_METHOD master
        if p_payload is not null then
            for pay in (
                select jt.method, jt.amount
                  from json_table(p_payload,'$.payments[*]'
                       columns (method varchar2(30) path '$.method',
                                amount number path '$.amount')) jt
                 where jt.amount is not null
            ) loop
                if pay.amount < 0 then
                    raise_application_error(-20431,'Payment amount cannot be negative');
                end if;
                if pay.amount = 0 then
                    continue;
                end if;
                declare
                    l_mcode varchar2(30);
                    l_acct  number;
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
                        raise_application_error(-20430,'Unknown or inactive payment method: '||l_pm);
                    end;
                    l_acct := PKG_UTIL.gl_account_for_method(l_mcode);
                    insert into SAL_PAYMENT(sal_id,pay_seq,payment_method,amount,created_by)
                    values (l_sal_id, (select nvl(max(pay_seq),0)+1 from SAL_PAYMENT where sal_id=l_sal_id),
                            l_mcode, pay.amount, p_user);
                    l_paid := l_paid + pay.amount;
                    l_pays.extend;
                    l_pays(l_pays.count) := t_pay_rec(l_mcode, pay.amount, l_acct);
                end;
            end loop;
        end if;

        l_change := greatest(l_paid - l_net, 0);
        l_due    := greatest(l_net - l_paid, 0);

        update SAL_HEADER
           set status='CONFIRMED', subtotal=l_subtotal, discount_amt=l_disc_amt,
               net_amount=l_net, paid_amount=l_paid, change_amount=l_change,
               due_amount=l_due,
               payment_method = case when (select count(distinct payment_method) from SAL_PAYMENT where sal_id=l_sal_id) > 1
                                      then 'SPLIT'
                                      else (select max(payment_method) from SAL_PAYMENT where sal_id=l_sal_id) end
         where sal_id=l_sal_id;

        -- Journal entry (single compound JE):
        -- Dr tender accounts (tendered - allocated change), Dr AR (due), Dr COGS
        -- Cr Sales (net), Cr Inventory (cogs)
        declare
            type t_amt_tab is table of number index by pls_integer;
            l_accts  t_amt_tab;
            l_amts   t_amt_tab;
            l_i      pls_integer;
            l_j      pls_integer;
            l_found  boolean;
            l_rem    number;
            l_take   number;
            l_pass   pls_integer;
            l_cash_acct number := PKG_UTIL.gl_account('CASH');
            l_ar_acct    number := PKG_UTIL.gl_account('AR');
            l_cogs_acct  number := PKG_UTIL.gl_account('COGS');
            l_inv_acct   number := PKG_UTIL.gl_account('INVENTORY');
            l_sales_acct number := PKG_UTIL.gl_account('SALES');
        begin
            -- aggregate tender per GL account (first-seen order)
            for i in 1..l_pays.count loop
                l_found := false;
                for j in 1..l_accts.count loop
                    if l_accts(j) = l_pays(i).acct then
                        l_amts(j) := l_amts(j) + l_pays(i).amount;
                        l_found := true;
                    end if;
                end loop;
                if not l_found then
                    l_accts(l_accts.count+1) := l_pays(i).acct;
                    l_amts(l_accts.count)  := l_pays(i).amount;
                end if;
            end loop;

            -- allocate change: cash account first, then remaining tender accounts
            l_rem := l_change;
            for l_pass in 1..2 loop
                for j in 1..l_accts.count loop
                    if (l_pass=1 and l_accts(j)=l_cash_acct)
                       or (l_pass=2 and l_accts(j)<>l_cash_acct) then
                        l_take := least(l_rem, l_amts(j));
                        l_amts(j) := l_amts(j) - l_take;
                        l_rem := l_rem - l_take;
                    end if;
                end loop;
            end loop;

            for j in 1..l_accts.count loop
                if l_amts(j) > 0.004 then
                    add_line(l_accts(j), l_amts(j), 0, 'Tender '||l_inv_no);
                end if;
            end loop;
            if l_due > 0.004 then
                add_line(l_ar_acct, l_due, 0, 'Receivable '||l_inv_no);
            end if;
            if l_cogs > 0.004 then
                add_line(l_cogs_acct, l_cogs, 0, 'COGS '||l_inv_no);
            end if;
            add_line(l_sales_acct, 0, l_net, 'Sales '||l_inv_no);
            if l_cogs > 0.004 then
                add_line(l_inv_acct, 0, l_cogs, 'Inventory out '||l_inv_no);
            end if;
            l_arr := l_arr || ']';
            l_lines := l_arr;

            declare l_j2 number; begin l_j2 := PKG_FINANCE.post_journal(systimestamp,'Sale '||l_inv_no,'SALE',l_sal_id,l_inv_no,l_lines,p_user); end;
        end;

        PKG_UTIL.audit('CREATE','SALES','SAL_HEADER',l_sal_id,l_inv_no||' net='||l_net||' paid='||l_paid);
        return l_inv_no;
    exception when others then
        raise;
    end post_sale;

    ------------------------------------------------------------------
    procedure cancel_sale(p_sal_id in number, p_user in varchar2, p_reason in varchar2 default null) is
        h SAL_HEADER%rowtype;
    begin
        select * into h from SAL_HEADER where sal_id=p_sal_id for update;
        if h.status <> 'CONFIRMED' then
            raise_application_error(-20410,'Sale is not CONFIRMED');
        end if;

        -- restore stock per detail line (to original batch)
        for d in (select * from SAL_DETAIL where sal_id=p_sal_id) loop
            PKG_INVENTORY.restore_stock(d.batch_id, h.warehouse_id, d.qty,
                'SALES_RETURN','SALE_CANCEL',p_sal_id,h.inv_no,null,p_user);
        end loop;

        -- reverse journal
        for j in (select je_id from FIN_JOURNAL_H where ref_type='SALE' and ref_id=p_sal_id and status='POSTED') loop
            PKG_FINANCE.reverse_journal(j.je_id, p_user, 'Sale cancelled: '||h.inv_no);
        end loop;

        update SAL_HEADER set status='CANCELLED', cancelled_by=p_user,
               cancelled_date=systimestamp, notes = nvl(notes,'')||' CANCEL: '||nvl(p_reason,'')
         where sal_id=p_sal_id;
        PKG_UTIL.audit('CANCEL','SALES','SAL_HEADER',p_sal_id,h.inv_no);
    end cancel_sale;

    ------------------------------------------------------------------
    function sales_return(p_sal_id in number, p_items in clob,
                          p_refund_method in varchar2, p_reason in varchar2,
                          p_user in varchar2) return number is
        h SAL_HEADER%rowtype;
        l_sret_id number;
        l_sret_no varchar2(40);
        l_total number := 0;
        l_cash  number := 0;
        l_prior_ret number;
        l_kept  number;
        l_effective_bill number;
        l_overpaid number;
        l_ret_all_qty number;
        l_all_qty number;
    begin
        select * into h from SAL_HEADER where sal_id=p_sal_id;
        if h.status not in ('CONFIRMED','RETURNED') then
            raise_application_error(-20420,'Sale cannot be returned (status '||h.status||')');
        end if;

        l_sret_no := PKG_UTIL.next_doc_no('SRET');
        insert into SAL_RETURN_H(sret_no,sal_id,customer_id,branch_id,total_amount,
                                 refund_method,reason,created_by)
        values (l_sret_no,p_sal_id,h.customer_id,h.branch_id,0,p_refund_method,p_reason,p_user)
        returning sret_id into l_sret_id;

        for it in (
            select jt.sal_dtl_id, jt.qty from json_table(p_items,'$[*]'
                columns (sal_dtl_id number path '$.sal_dtl_id', qty number path '$.qty')) jt
        ) loop
            declare
                d SAL_DETAIL%rowtype;
                l_already number;
                l_amt number;
            begin
                select * into d from SAL_DETAIL where sal_dtl_id=it.sal_dtl_id and sal_id=p_sal_id;
                if d.sal_dtl_id is null then
                    raise_application_error(-20421,'Invalid sale line '||it.sal_dtl_id);
                end if;
                select nvl(sum(rd.qty),0) into l_already
                  from SAL_RETURN_D rd join SAL_RETURN_H rh on rh.sret_id=rd.sret_id
                 where rd.sal_dtl_id = it.sal_dtl_id and rh.status='CONFIRMED';
                if it.qty <= 0 or it.qty > d.qty - l_already + 0.0001 then
                    raise_application_error(-20422,'Return qty exceeds sold qty for line '||it.sal_dtl_id);
                end if;
                l_amt := round(it.qty * d.rate, 2);
                l_total := l_total + l_amt;

                insert into SAL_RETURN_D(sret_id,sal_dtl_id,med_id,batch_id,qty,rate,amount)
                values (l_sret_id,it.sal_dtl_id,d.med_id,d.batch_id,it.qty,d.rate,l_amt);

                -- restore stock to the same batch
                PKG_INVENTORY.restore_stock(d.batch_id, h.warehouse_id, it.qty,
                    'SALES_RETURN','SALE_RETURN',l_sret_id,l_sret_no,d.rate,p_user);
            end;
        end loop;

        if l_total <= 0 then
            raise_application_error(-20423,'Nothing to return');
        end if;

        -- cash settlement = overpaid portion only
        select nvl(sum(total_amount),0) into l_prior_ret
          from SAL_RETURN_H where sal_id=p_sal_id and status='CONFIRMED' and sret_id<>l_sret_id;
        l_kept := h.paid_amount - h.change_amount;
        l_effective_bill := h.net_amount - l_prior_ret - l_total;
        l_overpaid := greatest(0, l_kept - l_effective_bill);
        if upper(nvl(p_refund_method,'CREDIT')) in ('CASH','BANK') then
            l_cash := least(l_total, l_overpaid);
        else
            l_cash := 0;
        end if;

        update SAL_RETURN_H set total_amount=l_total, cash_amount=l_cash where sret_id=l_sret_id;

        -- customer cash refund row (is_refund=Y adds back to balance formula)
        if h.customer_id is not null and l_cash > 0 then
            insert into PAR_PAYMENT(party_type,party_id,pay_date,amount,payment_method,
                                    ref_type,ref_id,is_refund,narration,created_by)
            values ('C',h.customer_id,systimestamp,l_cash,p_refund_method,
                    'SALE_RETURN',l_sret_id,'Y',
                    'Cash refund '||l_sret_no,p_user);
        end if;

        -- JE: Dr Sales(total) Cr AR(total); if cash: Dr AR(cash) Cr Cash(cash)
        declare
            l_arr clob;
            l_sales number := PKG_UTIL.gl_account('SALES');
            l_ar    number := PKG_UTIL.gl_account('AR');
        begin
            l_arr := '[' ||
                json_object('account_id' value l_sales,'dr' value l_total,'cr' value 0,'narration' value 'Sales return '||l_sret_no) || ',' ||
                json_object('account_id' value l_ar,'dr' value 0,'cr' value l_total,'narration' value 'AR reversal '||l_sret_no) || ']';
            declare l_j number; begin l_j := PKG_FINANCE.post_journal(systimestamp,'Sales return '||l_sret_no,
                                     'SALE_RETURN',l_sret_id,l_sret_no,l_arr,p_user); end;
            if l_cash > 0 then
                l_arr := '[' ||
                    json_object('account_id' value l_ar,'dr' value l_cash,'cr' value 0,'narration' value 'Settle refund '||l_sret_no) || ',' ||
                    json_object('account_id' value PKG_UTIL.gl_account_for_method(p_refund_method),'dr' value 0,'cr' value l_cash,'narration' value 'Refund paid '||l_sret_no) || ']';
                declare l_j2 number; begin l_j2 := PKG_FINANCE.post_journal(systimestamp,'Sales return cash '||l_sret_no,
                                         'SALE_RETURN',l_sret_id,l_sret_no,l_arr,p_user); end;
            end if;
        end;

        -- mark sale RETURNED if everything came back
        select nvl(sum(d.qty),0) into l_all_qty from SAL_DETAIL d where d.sal_id=p_sal_id;
        select nvl(sum(rd.qty),0) into l_ret_all_qty
          from SAL_RETURN_D rd join SAL_RETURN_H rh on rh.sret_id=rd.sret_id
          join SAL_DETAIL d on d.sal_dtl_id=rd.sal_dtl_id
         where d.sal_id=p_sal_id and rh.status='CONFIRMED';
        if l_ret_all_qty >= l_all_qty - 0.0001 then
            update SAL_HEADER set status='RETURNED' where sal_id=p_sal_id;
        end if;

        PKG_UTIL.audit('CREATE','SALES','SAL_RETURN_H',l_sret_id,l_sret_no||' total='||l_total||' cash='||l_cash);
        return l_sret_id;
    exception when others then raise; end sales_return;

end PKG_SALES;
/
