set define off verify off feedback on
--------------------------------------------------------------------------------
-- PKG_UTIL : shared utilities - doc numbers, audit, crypto, GL account lookup
--------------------------------------------------------------------------------
create or replace package PKG_UTIL is
    function next_doc_no(p_type in varchar2) return varchar2;
    procedure audit(p_action in varchar2, p_module in varchar2 default null,
                    p_entity in varchar2 default null, p_entity_id in varchar2 default null,
                    p_details in varchar2 default null);
    function hash_password(p_password in varchar2) return varchar2;
    function verify_password(p_password in varchar2, p_hash in varchar2) return varchar2;
    function gl_account(p_subtype in varchar2) return number;
    function gl_account_for_method(p_method in varchar2) return number;
    function company_id return number;
    function near_expiry_days return number;
    function currency_symbol return varchar2;
end PKG_UTIL;
/
create or replace package body PKG_UTIL is

    ------------------------------------------------------------------
    -- Document number generator. p_type values:
    --   SALE, SRET, PURCHASE, PRET, JE, EXP, ADJ, TRF
    ------------------------------------------------------------------
    function next_doc_no(p_type in varchar2) return varchar2 is
        l_period varchar2(10) := to_char(sysdate,'YYYY');
        l_prefix varchar2(30);
        l_last   number;
        l_co    ORG_COMPANY%rowtype;
    begin
        select * into l_co from ORG_COMPANY where rownum = 1;
        l_prefix := case p_type
                      when 'SALE'     then l_co.invoice_prefix
                      when 'SRET'     then l_co.return_prefix
                      when 'PURCHASE' then l_co.purchase_prefix
                      else p_type||'-'
                    end;

        merge into ORG_DOC_SEQUENCE s
        using (select p_type as doc_type, l_period as period from dual) d
        on (s.doc_type = d.doc_type and s.period = d.period)
        when not matched then
            insert (doc_type, period, last_value) values (d.doc_type, d.period, 0);

        select last_value into l_last
          from ORG_DOC_SEQUENCE
         where doc_type = p_type and period = l_period
           for update;

        update ORG_DOC_SEQUENCE
           set last_value = last_value + 1
         where doc_type = p_type and period = l_period;

        return l_prefix || l_period || '-' || lpad(l_last + 1, 6, '0');
    exception
        when no_data_found then
            -- no company row yet; still produce a number
            merge into ORG_DOC_SEQUENCE s
            using (select p_type as doc_type, l_period as period from dual) d
            on (s.doc_type = d.doc_type and s.period = d.period)
            when not matched then
                insert (doc_type, period, last_value) values (d.doc_type, d.period, 0);
            select last_value into l_last
              from ORG_DOC_SEQUENCE
             where doc_type = p_type and period = l_period
               for update;
            update ORG_DOC_SEQUENCE
               set last_value = last_value + 1
             where doc_type = p_type and period = l_period;
            return p_type || '-' || l_period || '-' || lpad(l_last + 1, 6, '0');
    end next_doc_no;

    ------------------------------------------------------------------
    procedure audit(p_action in varchar2, p_module in varchar2 default null,
                    p_entity in varchar2 default null, p_entity_id in varchar2 default null,
                    p_details in varchar2 default null) is
        l_user varchar2(100) := nvl(sys_context('APEX$SESSION','APP_USER'),
                                    nvl(sys_context('USERENV','SESSION_USER'),'SYSTEM'));
    begin
        insert into AUD_LOG(username, action, module, entity, entity_id, details)
        values (l_user, upper(substr(p_action,1,50)), p_module, p_entity,
                p_entity_id, substr(p_details,1,4000));
    exception when others then null;  -- audit must never break a business txn
    end audit;

    ------------------------------------------------------------------
    function hash_password(p_password in varchar2) return varchar2 is
    begin
        return lower(rawtohex(dbms_crypto.hash(
                   utl_raw.cast_to_raw(p_password), dbms_crypto.hash_sh256)));
    end hash_password;

    function verify_password(p_password in varchar2, p_hash in varchar2) return varchar2 is
    begin
        if hash_password(p_password) = lower(p_hash) then return 'Y'; else return 'N'; end if;
    exception when others then return 'N';
    end verify_password;

    ------------------------------------------------------------------
    -- First active GL account of a sub_type (e.g. CASH, BANK, AR, AP,
    -- INVENTORY, COGS, SALES, PURCHASE_RETURNS)
    ------------------------------------------------------------------
    function gl_account(p_subtype in varchar2) return number is
        l_id number;
    begin
        select account_id into l_id
          from FIN_ACCOUNT
         where upper(sub_type) = upper(p_subtype) and status='A' and is_group='N'
         order by account_id
         fetch first 1 rows only;
        return l_id;
    exception when no_data_found then
        raise_application_error(-20001, 'No GL account configured for sub_type: '||p_subtype);
    end gl_account;

    ------------------------------------------------------------------
    -- Map a tender method to a GL cash/bank account.
    -- Resolution order:
    --   1) FIN_PAYMENT_METHOD.gl_sub_type for the matching active method
    --      (method_code or method_name, case-insensitive)
    --   2) legacy: FIN_ACCOUNT.sub_type = method, then BANK, then CASH
    ------------------------------------------------------------------
    function gl_account_for_method(p_method in varchar2) return number is
        l_id  number;
        l_sub varchar2(30);
    begin
        if p_method is not null then
            begin
                select gl_sub_type into l_sub
                  from FIN_PAYMENT_METHOD
                 where is_active='Y'
                   and (upper(method_code)=upper(p_method)
                        or upper(method_name)=upper(p_method))
                 fetch first 1 rows only;
                if l_sub is not null then
                    return gl_account(l_sub);
                end if;
            exception when no_data_found then null;
                      when others then null; end;
            begin
                select account_id into l_id
                  from FIN_ACCOUNT
                 where upper(sub_type) = upper(p_method) and status='A' and is_group='N'
                 order by account_id fetch first 1 rows only;
                return l_id;
            exception when no_data_found then null; end;
            begin
                select account_id into l_id
                  from FIN_ACCOUNT
                 where upper(sub_type) = 'BANK' and status='A' and is_group='N'
                 order by account_id fetch first 1 rows only;
                return l_id;
            exception when no_data_found then null; end;
        end if;
        return gl_account('CASH');
    end gl_account_for_method;

    function company_id return number is
        l_id number;
    begin
        select company_id into l_id from ORG_COMPANY where rownum=1;
        return l_id;
    exception when no_data_found then return null;
    end company_id;

    function near_expiry_days return number is
        l_n number;
    begin
        select near_expiry_days into l_n from ORG_COMPANY where rownum=1;
        return nvl(l_n,90);
    exception when no_data_found then return 90;
    end near_expiry_days;

    function currency_symbol return varchar2 is
        l_s varchar2(10);
    begin
        select currency_symbol into l_s from ORG_COMPANY where rownum=1;
        return nvl(l_s,'BDT');
    exception when no_data_found then return 'BDT';
    end currency_symbol;

end PKG_UTIL;
/
