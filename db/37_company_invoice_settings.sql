set define off verify off feedback on
--------------------------------------------------------------------------------
-- 37: Extended company profile columns + invoice/receipt settings table.
-- Adds business registration fields to ORG_COMPANY and creates
-- ORG_INVOICE_SETTING (single row per company) for receipt display options.
--------------------------------------------------------------------------------

alter table ORG_COMPANY add (
    business_reg_no   varchar2(100),
    trade_license_no  varchar2(100),
    country           varchar2(100),
    time_zone         varchar2(50)
);

create table ORG_INVOICE_SETTING (
    setting_id          number(18) generated always as identity primary key,
    company_id          number(10) not null references ORG_COMPANY(company_id),
    show_logo           varchar2(1)  default 'Y' not null,
    show_customer       varchar2(1)  default 'Y' not null,
    show_customer_phone varchar2(1)  default 'Y' not null,
    show_branch         varchar2(1)  default 'N' not null,
    show_tax            varchar2(1)  default 'N' not null,
    show_discount       varchar2(1)  default 'Y' not null,
    show_payment_method varchar2(1)  default 'Y' not null,
    show_paid           varchar2(1)  default 'Y' not null,
    show_change         varchar2(1)  default 'Y' not null,
    show_due            varchar2(1)  default 'Y' not null,
    paper_size          varchar2(10) default '80mm' not null,  -- 80mm | 58mm | A4
    print_margin        varchar2(20) default '1.5mm',
    font_size           varchar2(10) default 'normal',         -- small | normal | large
    terms_text          clob,
    created_date        timestamp    default systimestamp not null,
    updated_date        timestamp    default systimestamp not null,
    constraint ck_ois_paper check (paper_size in ('80mm','58mm','A4')),
    constraint ck_ois_font  check (font_size in ('small','normal','large'))
);
create unique index ux_ois_company on ORG_INVOICE_SETTING(company_id);

-- seed defaults for every existing company
insert into ORG_INVOICE_SETTING(company_id)
select company_id from ORG_COMPANY
where not exists (select 1 from ORG_INVOICE_SETTING s where s.company_id = ORG_COMPANY.company_id);

commit;
