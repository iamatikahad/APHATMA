set define off verify off feedback on
--------------------------------------------------------------------------------
-- PKG_ACCOUNTING : financial-year closing, opening-balance helpers
--------------------------------------------------------------------------------
create or replace package PKG_ACCOUNTING is
    -- Closes a fiscal year: posts year-end closing journal moving all
    -- INCOME/EXPENSE balances into Retained Earnings, marks FY CLOSED and
    -- creates the next fiscal year as OPEN. Returns the closing JE id
    -- (null when there was no P&L activity to close).
    function close_fiscal_year(p_fy_id in number, p_user in varchar2) return number;

    -- Net profit/(loss) of a fiscal year from POSTED journals (INCOME - EXPENSE)
    function fy_net_result(p_fy_id in number) return number;
end PKG_ACCOUNTING;
/
create or replace package body PKG_ACCOUNTING is

    function fy_net_result(p_fy_id in number) return number is
        l_from date; l_to date; l_net number;
    begin
        select start_date, end_date into l_from, l_to
          from FIN_FISCAL_YEAR where fy_id=p_fy_id;
        -- cr-dr is positive for income, negative for expense -> net P&L result
        select nvl(sum(l.cr_amount-l.dr_amount),0)
          into l_net
          from FIN_JOURNAL_D l
          join FIN_JOURNAL_H h on h.je_id=l.je_id and h.status='POSTED' and h.ref_type<>'FY_CLOSE'
          join FIN_ACCOUNT a on a.account_id=l.account_id
         where h.je_date >= l_from and h.je_date < l_to + 1
           and a.account_type in ('INCOME','EXPENSE');
        return l_net;
    exception when no_data_found then
        raise_application_error(-20500,'Fiscal year not found: '||p_fy_id);
    end fy_net_result;

    function close_fiscal_year(p_fy_id in number, p_user in varchar2) return number is
        fy FIN_FISCAL_YEAR%rowtype;
        l_from date; l_to date;
        l_net number;
        l_re_acct number;
        l_je number;
        l_arr clob := '[';
        l_first boolean := true;
        l_has_lines boolean := false;

        procedure add_line(p_acct number, p_dr number, p_cr number, p_narr varchar2) is
        begin
            if not l_first then l_arr := l_arr || ','; end if;
            l_first := false;
            l_has_lines := true;
            l_arr := l_arr || json_object('account_id' value p_acct,'dr' value p_dr,'cr' value p_cr,'narration' value p_narr);
        end;

    begin
        select * into fy from FIN_FISCAL_YEAR where fy_id=p_fy_id for update;
        if fy.status <> 'OPEN' then
            raise_application_error(-20501,'Fiscal year '||fy.fy_code||' is already CLOSED');
        end if;

        l_from := fy.start_date; l_to := fy.end_date;
        l_re_acct := PKG_UTIL.gl_account('RE');

        -- zero out every INCOME/EXPENSE account that moved during the FY
        for a in (
            select a.account_id, a.account_code, a.account_name, a.account_type,
                   nvl(sum(l.dr_amount),0) dr, nvl(sum(l.cr_amount),0) cr
              from FIN_ACCOUNT a
              join FIN_JOURNAL_D l on l.account_id=a.account_id
              join FIN_JOURNAL_H h on h.je_id=l.je_id and h.status='POSTED' and h.ref_type<>'FY_CLOSE'
             where a.account_type in ('INCOME','EXPENSE')
               and h.je_date >= l_from and h.je_date < l_to + 1
             group by a.account_id, a.account_code, a.account_name, a.account_type
            having nvl(sum(l.dr_amount),0) <> nvl(sum(l.cr_amount),0)
             order by a.account_code
        ) loop
            if a.account_type='INCOME' then
                -- income normally has a credit balance -> debit to zero
                if a.cr > a.dr then
                    add_line(a.account_id, a.cr - a.dr, 0, 'Year-end close '||fy.fy_code||' '||a.account_name);
                else
                    add_line(a.account_id, 0, a.dr - a.cr, 'Year-end close '||fy.fy_code||' '||a.account_name);
                end if;
            else
                -- expense normally has a debit balance -> credit to zero
                if a.dr > a.cr then
                    add_line(a.account_id, 0, a.dr - a.cr, 'Year-end close '||fy.fy_code||' '||a.account_name);
                else
                    add_line(a.account_id, a.cr - a.dr, 0, 'Year-end close '||fy.fy_code||' '||a.account_name);
                end if;
            end if;
        end loop;

        l_net := fy_net_result(p_fy_id);

        if l_has_lines then
            -- plug the net result into Retained Earnings
            if l_net > 0.004 then
                add_line(l_re_acct, 0, l_net, 'Net profit '||fy.fy_code||' to retained earnings');
            elsif l_net < -0.004 then
                add_line(l_re_acct, -l_net, 0, 'Net loss '||fy.fy_code||' to retained earnings');
            end if;
            l_arr := l_arr || ']';

            l_je := PKG_FINANCE.post_journal(l_to + 1,
                        'Year-end closing '||fy.fy_code, 'FY_CLOSE', p_fy_id, fy.fy_code,
                        l_arr, p_user);
        end if;

        update FIN_FISCAL_YEAR
           set status='CLOSED', close_je_id=l_je, closed_by=p_user, closed_date=systimestamp
         where fy_id=p_fy_id;

        -- open the next consecutive financial year (same month-day window +1y)
        declare
            l_next_code varchar2(20);
            l_next_start date;
            l_next_end   date;
        begin
            l_next_start := add_months(l_from, 12);
            l_next_end   := add_months(l_to, 12);
            l_next_code  := to_char(l_next_start,'YYYY')||'-'||to_char(l_next_end,'YY');
            insert into FIN_FISCAL_YEAR(fy_code,start_date,end_date,status,created_by)
            select l_next_code, l_next_start, l_next_end, 'OPEN', p_user from dual
            where not exists (select 1 from FIN_FISCAL_YEAR where fy_code=l_next_code);
        end;

        PKG_UTIL.audit('CLOSE','FINANCE','FIN_FISCAL_YEAR',p_fy_id,fy.fy_code||' net='||l_net);
        return l_je;
    exception when others then
        raise;
    end close_fiscal_year;

end PKG_ACCOUNTING;
/
