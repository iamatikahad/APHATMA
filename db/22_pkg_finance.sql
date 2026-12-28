set define off verify off feedback on
--------------------------------------------------------------------------------
-- PKG_FINANCE : journal entries, expenses, accounting helpers
--------------------------------------------------------------------------------
create or replace package PKG_FINANCE is
    -- p_lines: JSON array [{"account_id":n,"dr":n,"cr":n,"narration":"..."}]
    function post_journal(
        p_je_date     in timestamp,
        p_narration   in varchar2,
        p_ref_type    in varchar2,
        p_ref_id      in number,
        p_ref_no      in varchar2,
        p_lines       in clob,
        p_user        in varchar2) return number;

    procedure reverse_journal(p_je_id in number, p_user in varchar2, p_reason in varchar2 default null);

    function post_expense(
        p_exp_cat_id    in number,
        p_branch_id     in number,
        p_exp_date      in timestamp,
        p_amount        in number,
        p_payment_method in varchar2,
        p_account_id    in number,      -- cash/bank GL account paid from
        p_description   in varchar2,
        p_user          in varchar2) return number;  -- returns exp_id

    -- Trial balance / P&L / balance sheet helpers
    function trial_balance(p_from in date default null, p_to in date default null)
        return sys_refcursor;
end PKG_FINANCE;
/
create or replace package body PKG_FINANCE is

    function post_journal(
        p_je_date     in timestamp,
        p_narration   in varchar2,
        p_ref_type    in varchar2,
        p_ref_id      in number,
        p_ref_no      in varchar2,
        p_lines       in clob,
        p_user        in varchar2) return number is
        l_je_id  number;
        l_je_no  varchar2(40);
        l_dr     number := 0;
        l_cr     number := 0;
        l_cnt    number := 0;
        l_fy_cl  number := 0;
    begin
        select count(*), nvl(sum(d.dr),0), nvl(sum(d.cr),0)
          into l_cnt, l_dr, l_cr
          from json_table(p_lines, '$[*]'
               columns (account_id number path '$.account_id',
                        dr        number path '$.dr',
                        cr        number path '$.cr',
                        narration varchar2(500) path '$.narration')) d;

        if l_cnt = 0 then
            raise_application_error(-20200,'Journal entry has no lines');
        end if;
        if abs(l_dr - l_cr) > 0.005 then
            raise_application_error(-20201,'Journal not balanced: DR='||l_dr||' CR='||l_cr);
        end if;
        if l_dr = 0 then
            raise_application_error(-20202,'Journal total is zero');
        end if;

        -- protect closed financial periods: no posting inside a CLOSED FY
        select count(*) into l_fy_cl
          from FIN_FISCAL_YEAR
         where status='CLOSED'
           and nvl(p_je_date,systimestamp) >= start_date
           and nvl(p_je_date,systimestamp) < end_date + 1;
        if l_fy_cl > 0 then
            raise_application_error(-20510,'Cannot post: the financial year for this date is CLOSED');
        end if;

        l_je_no := PKG_UTIL.next_doc_no('JE');

        insert into FIN_JOURNAL_H(je_no,je_date,narration,ref_type,ref_id,ref_no,status,created_by)
        values (l_je_no,nvl(p_je_date,systimestamp),p_narration,p_ref_type,p_ref_id,p_ref_no,'POSTED',p_user)
        returning je_id into l_je_id;

        insert into FIN_JOURNAL_D(je_id,account_id,dr_amount,cr_amount,narration)
        select l_je_id, d.account_id, nvl(d.dr,0), nvl(d.cr,0), d.narration
          from json_table(p_lines, '$[*]'
               columns (account_id number path '$.account_id',
                        dr        number path '$.dr',
                        cr        number path '$.cr',
                        narration varchar2(500) path '$.narration')) d;

        PKG_UTIL.audit('POST','FINANCE','FIN_JOURNAL_H',l_je_id,l_je_no||' '||p_narration);
        return l_je_id;
    end post_journal;

    ------------------------------------------------------------------
    procedure reverse_journal(p_je_id in number, p_user in varchar2, p_reason in varchar2 default null) is
        l_h FIN_JOURNAL_H%rowtype;
        l_new_id number;
        l_lines clob;
    begin
        select * into l_h from FIN_JOURNAL_H where je_id=p_je_id for update;
        if l_h.status <> 'POSTED' then
            raise_application_error(-20210,'Journal is not POSTED');
        end if;

        select json_arrayagg(json_object('account_id' value account_id,
                                         'dr' value cr_amount,'cr' value dr_amount,
                                         'narration' value 'Reversal: '||nvl(narration,'')))
          into l_lines
          from FIN_JOURNAL_D where je_id=p_je_id;

        l_new_id := post_journal(systimestamp,
                                 'REVERSAL of '||l_h.je_no||' : '||nvl(p_reason,l_h.narration),
                                 'REVERSAL', p_je_id, l_h.je_no, l_lines, p_user);

        update FIN_JOURNAL_H set status='REVERSED', reversed_je_id=l_new_id
         where je_id=p_je_id;
    end reverse_journal;

    ------------------------------------------------------------------
    function post_expense(
        p_exp_cat_id     in number,
        p_branch_id      in number,
        p_exp_date       in timestamp,
        p_amount         in number,
        p_payment_method in varchar2,
        p_account_id     in number,
        p_description    in varchar2,
        p_user           in varchar2) return number is
        l_exp_id number;
        l_exp_no varchar2(40);
        l_exp_acct number;
        l_pay_acct number;
        l_lines clob;
    begin
        if p_amount is null or p_amount <= 0 then
            raise_application_error(-20220,'Expense amount must be > 0');
        end if;
        -- account paid FROM: explicit GL account, else resolve from payment method
        l_pay_acct := nvl(p_account_id, PKG_UTIL.gl_account_for_method(p_payment_method));
        l_exp_no := PKG_UTIL.next_doc_no('EXP');

        insert into FIN_EXPENSE(exp_no,exp_cat_id,branch_id,exp_date,amount,
                                payment_method,account_id,description,created_by)
        values (l_exp_no,p_exp_cat_id,p_branch_id,nvl(p_exp_date,systimestamp),p_amount,
                p_payment_method,p_account_id,p_description,p_user)
        returning exp_id into l_exp_id;

        -- expense GL account: from category, else generic EXPENSE
        select gl_account_id into l_exp_acct from FIN_EXPENSE_CATEGORY where exp_cat_id=p_exp_cat_id;
        if l_exp_acct is null then l_exp_acct := PKG_UTIL.gl_account('EXPENSE'); end if;

        l_lines := json_array(json_object('account_id' value l_exp_acct,'dr' value p_amount,'cr' value 0,'narration' value p_description),
                              json_object('account_id' value l_pay_acct,'dr' value 0,'cr' value p_amount,'narration' value p_description));

        declare l_j number; begin
            l_j := post_journal(nvl(p_exp_date,systimestamp),
                                'Expense '||l_exp_no||' '||nvl(p_description,''),
                                'EXPENSE', l_exp_id, l_exp_no, l_lines, p_user);
        end;

        PKG_UTIL.audit('CREATE','FINANCE','FIN_EXPENSE',l_exp_id,l_exp_no);
        return l_exp_id;
    end post_expense;

    ------------------------------------------------------------------
    function trial_balance(p_from in date default null, p_to in date default null)
        return sys_refcursor is
        l_rc sys_refcursor;
    begin
        open l_rc for
            select a.account_code, a.account_name, a.account_type, a.sub_type,
                   nvl((select sum(d.dr_amount-d.cr_amount)
                          from FIN_JOURNAL_D d join FIN_JOURNAL_H h on h.je_id=d.je_id
                         where d.account_id=a.account_id and h.status='POSTED'
                           and h.je_date >= nvl(p_from, date '1900-01-01')
                           and h.je_date <  nvl(p_to,   date '9999-12-31') + 1),0) as balance
              from FIN_ACCOUNT a
             where a.is_group='N' and a.status='A'
             order by a.account_code;
        return l_rc;
    end trial_balance;

end PKG_FINANCE;
/
