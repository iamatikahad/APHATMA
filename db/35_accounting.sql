set define off feedback on verify off
--------------------------------------------------------------------------------
-- Accounting foundation: fiscal years, HR employees, payroll, extra GL accounts
--------------------------------------------------------------------------------

-- extra GL accounts needed by the accounting module
insert into FIN_ACCOUNT(account_code,account_name,account_type,sub_type,is_group,status)
select '2150','Salary Payable','LIABILITY','SALARY_PAYABLE','N','A' from dual
where not exists (select 1 from FIN_ACCOUNT where account_code='2150');
insert into FIN_ACCOUNT(account_code,account_name,account_type,sub_type,is_group,status)
select '3200','Owner Drawings','EQUITY','DRAWING','N','A' from dual
where not exists (select 1 from FIN_ACCOUNT where account_code='3200');
insert into FIN_ACCOUNT(account_code,account_name,account_type,sub_type,is_group,status)
select '2200','Loans Payable','LIABILITY','LOAN','N','A' from dual
where not exists (select 1 from FIN_ACCOUNT where account_code='2200');

--------------------------------------------------------------------------------
-- Fiscal year (Bangladesh convention: 1 July - 30 June, overridable)
--------------------------------------------------------------------------------
create table FIN_FISCAL_YEAR (
    fy_id          number(10)     generated always as identity primary key,
    fy_code        varchar2(20)   not null unique,          -- e.g. 2026-27
    start_date     date           not null,
    end_date       date           not null,
    status         varchar2(10)   default 'OPEN' not null check (status in ('OPEN','CLOSED')),
    opening_done   varchar2(1)    default 'N' not null check (opening_done in ('Y','N')),
    close_je_id    number(10),
    closed_by      varchar2(100),
    closed_date    timestamp,
    created_by     varchar2(100),
    created_date   timestamp      default systimestamp not null,
    constraint ck_fy_dates check (end_date > start_date)
);
create index idx_fy_dates on FIN_FISCAL_YEAR(start_date,end_date);

--------------------------------------------------------------------------------
-- HR employees & payroll
--------------------------------------------------------------------------------
create table HR_EMPLOYEE (
    emp_id         number(10)     generated always as identity primary key,
    emp_code       varchar2(20)   not null unique,
    emp_name       varchar2(200)  not null,
    designation    varchar2(100),
    phone          varchar2(50),
    join_date      date,
    basic_salary   number(15,2)   default 0 not null check (basic_salary >= 0),
    status         varchar2(1)    default 'A' not null check (status in ('A','I')),
    created_by     varchar2(100),
    created_date   timestamp      default systimestamp not null
);

create table HR_SALARY (
    sal_id         number(10)     generated always as identity primary key,
    emp_id         number(10)     not null references HR_EMPLOYEE(emp_id),
    salary_month   varchar2(7)    not null,                 -- YYYY-MM
    gross_amount   number(15,2)   not null check (gross_amount > 0),
    deduction      number(15,2)   default 0 not null check (deduction >= 0),
    net_amount     number(15,2)   not null check (net_amount >= 0),
    pay_date       date,
    payment_method varchar2(30),
    status         varchar2(10)   default 'ACCRUED' not null check (status in ('ACCRUED','PAID','CANCELLED')),
    accrual_je_id  number(10),
    payment_je_id  number(10),
    narration      varchar2(500),
    created_by     varchar2(100),
    created_date   timestamp      default systimestamp not null,
    paid_by        varchar2(100),
    paid_date      timestamp,
    constraint uq_salary_emp_month unique (emp_id, salary_month)
);
create index idx_salary_month on HR_SALARY(salary_month);

--------------------------------------------------------------------------------
-- Seed the current financial year (FY July-June; adjust as needed)
--------------------------------------------------------------------------------
insert into FIN_FISCAL_YEAR(fy_code,start_date,end_date,status,created_by)
select '2026-27', date '2026-07-01', date '2027-06-30', 'OPEN', 'system' from dual
where not exists (select 1 from FIN_FISCAL_YEAR where fy_code='2026-27');
commit;
