set define off verify off feedback on
--------------------------------------------------------------------------------
-- Seed part 2 : accounts, roles, permissions, users, opening journal
--------------------------------------------------------------------------------
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('1000','Assets','ASSET',null,'Y','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('1100','Current Assets','ASSET',null,'Y','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('1110','Cash on Hand','ASSET','CASH','N','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('1120','Bank Account','ASSET','BANK','N','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('1130','Accounts Receivable','ASSET','AR','N','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('1140','Supplier Advances','ASSET','ADVANCE','N','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('1200','Inventory','ASSET','INVENTORY','N','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('2000','Liabilities','LIABILITY',null,'Y','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('2100','Accounts Payable','LIABILITY','AP','N','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('2200','Customer Advances','LIABILITY','CADV','N','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('3000','Equity','EQUITY','CAPITAL','N','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('3100','Retained Earnings','EQUITY','RE','N','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('4000','Income','INCOME',null,'Y','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('4100','Sales Income','INCOME','SALES','N','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('5000','Expenses','EXPENSE',null,'Y','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('5100','Cost of Goods Sold','EXPENSE','COGS','N','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('5200','Operating Expenses','EXPENSE','EXPENSE','N','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('5210','Rent Expense','EXPENSE','EXP_RENT','N','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('5220','Salary Expense','EXPENSE','EXP_SALARY','N','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('5230','Utilities Expense','EXPENSE','EXP_UTIL','N','SYSTEM');
insert into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('5240','Miscellaneous Expense','EXPENSE','EXP_MISC','N','SYSTEM');

insert into FIN_EXPENSE_CATEGORY(cat_name, gl_account_id, status)
select 'Rent', account_id,'A' from FIN_ACCOUNT where account_code='5210';
insert into FIN_EXPENSE_CATEGORY(cat_name, gl_account_id, status)
select 'Salary', account_id,'A' from FIN_ACCOUNT where account_code='5220';
insert into FIN_EXPENSE_CATEGORY(cat_name, gl_account_id, status)
select 'Utilities', account_id,'A' from FIN_ACCOUNT where account_code='5230';
insert into FIN_EXPENSE_CATEGORY(cat_name, gl_account_id, status)
select 'Miscellaneous', account_id,'A' from FIN_ACCOUNT where account_code='5240';

insert into SEC_ROLE(role_name, description) values ('ADMIN','Full system administrator');
insert into SEC_ROLE(role_name, description) values ('MANAGER','Branch/store manager');
insert into SEC_ROLE(role_name, description) values ('PHARMACIST','Pharmacist - medicines & inventory');
insert into SEC_ROLE(role_name, description) values ('CASHIER','POS cashier');
insert into SEC_ROLE(role_name, description) values ('ACCOUNTANT','Accounts & finance');

insert into SEC_PERMISSION(perm_code, perm_name, module) values ('DASHBOARD.VIEW','View dashboard','DASHBOARD');
insert into SEC_PERMISSION(perm_code, perm_name, module) values ('POS.ACCESS','Use POS / sales','POS');
insert into SEC_PERMISSION(perm_code, perm_name, module) values ('POS.DISCOUNT','Apply any discount in POS','POS');
insert into SEC_PERMISSION(perm_code, perm_name, module) values ('POS.CANCEL','Cancel sales','POS');
insert into SEC_PERMISSION(perm_code, perm_name, module) values ('SALES.VIEW','View sales reports','SALES');
insert into SEC_PERMISSION(perm_code, perm_name, module) values ('SALES.RETURN','Process sales returns','SALES');
insert into SEC_PERMISSION(perm_code, perm_name, module) values ('PURCHASE.MANAGE','Create/confirm purchases','PURCHASE');
insert into SEC_PERMISSION(perm_code, perm_name, module) values ('MEDICINE.MANAGE','Manage medicine master','MEDICINE');
insert into SEC_PERMISSION(perm_code, perm_name, module) values ('INVENTORY.MANAGE','Stock adjust/transfer','INVENTORY');
insert into SEC_PERMISSION(perm_code, perm_name, module) values ('INVENTORY.VIEW','View stock reports','INVENTORY');
insert into SEC_PERMISSION(perm_code, perm_name, module) values ('PARTY.MANAGE','Manage customers & suppliers','PARTY');
insert into SEC_PERMISSION(perm_code, perm_name, module) values ('FINANCE.MANAGE','Journal, expenses, accounts','FINANCE');
insert into SEC_PERMISSION(perm_code, perm_name, module) values ('FINANCE.VIEW','View financial reports','FINANCE');
insert into SEC_PERMISSION(perm_code, perm_name, module) values ('ORG.MANAGE','Company/branch/warehouse settings','ORG');
insert into SEC_PERMISSION(perm_code, perm_name, module) values ('SECURITY.MANAGE','Users & roles','SECURITY');
insert into SEC_PERMISSION(perm_code, perm_name, module) values ('REPORTS.VIEW','View all reports','REPORTS');

insert into SEC_ROLE_PERMISSION(role_id, perm_id)
select r.role_id, p.perm_id from SEC_ROLE r, SEC_PERMISSION p where r.role_name='ADMIN';
insert into SEC_ROLE_PERMISSION(role_id, perm_id)
select r.role_id, p.perm_id from SEC_ROLE r, SEC_PERMISSION p
 where r.role_name='MANAGER'
   and p.perm_code in ('DASHBOARD.VIEW','POS.ACCESS','POS.DISCOUNT','POS.CANCEL',
                       'SALES.VIEW','SALES.RETURN','PURCHASE.MANAGE','MEDICINE.MANAGE',
                       'INVENTORY.MANAGE','INVENTORY.VIEW','PARTY.MANAGE',
                       'FINANCE.VIEW','REPORTS.VIEW');
insert into SEC_ROLE_PERMISSION(role_id, perm_id)
select r.role_id, p.perm_id from SEC_ROLE r, SEC_PERMISSION p
 where r.role_name='PHARMACIST'
   and p.perm_code in ('DASHBOARD.VIEW','POS.ACCESS','MEDICINE.MANAGE',
                       'INVENTORY.MANAGE','INVENTORY.VIEW','PARTY.MANAGE','REPORTS.VIEW');
insert into SEC_ROLE_PERMISSION(role_id, perm_id)
select r.role_id, p.perm_id from SEC_ROLE r, SEC_PERMISSION p
 where r.role_name='CASHIER'
   and p.perm_code in ('DASHBOARD.VIEW','POS.ACCESS','SALES.VIEW','SALES.RETURN','REPORTS.VIEW');
insert into SEC_ROLE_PERMISSION(role_id, perm_id)
select r.role_id, p.perm_id from SEC_ROLE r, SEC_PERMISSION p
 where r.role_name='ACCOUNTANT'
   and p.perm_code in ('DASHBOARD.VIEW','FINANCE.MANAGE','FINANCE.VIEW',
                       'PARTY.MANAGE','SALES.VIEW','REPORTS.VIEW');

insert into SEC_USER(username, password_hash, full_name, role_id, branch_id, created_by)
select 'admin', PKG_UTIL.hash_password('admin123'), 'System Administrator', r.role_id, b.branch_id, 'SYSTEM'
  from SEC_ROLE r, ORG_BRANCH b where r.role_name='ADMIN' and b.branch_code='BR01';
insert into SEC_USER(username, password_hash, full_name, role_id, branch_id, created_by)
select 'manager', PKG_UTIL.hash_password('manager123'), 'Store Manager', r.role_id, b.branch_id, 'SYSTEM'
  from SEC_ROLE r, ORG_BRANCH b where r.role_name='MANAGER' and b.branch_code='BR01';
insert into SEC_USER(username, password_hash, full_name, role_id, branch_id, created_by)
select 'cashier', PKG_UTIL.hash_password('cashier123'), 'POS Cashier', r.role_id, b.branch_id, 'SYSTEM'
  from SEC_ROLE r, ORG_BRANCH b where r.role_name='CASHIER' and b.branch_code='BR01';
insert into SEC_USER(username, password_hash, full_name, role_id, branch_id, created_by)
select 'pharmacist', PKG_UTIL.hash_password('pharma123'), 'Pharmacist', r.role_id, b.branch_id, 'SYSTEM'
  from SEC_ROLE r, ORG_BRANCH b where r.role_name='PHARMACIST' and b.branch_code='BR01';
insert into SEC_USER(username, password_hash, full_name, role_id, branch_id, created_by)
select 'accountant', PKG_UTIL.hash_password('acc123'), 'Accountant', r.role_id, b.branch_id, 'SYSTEM'
  from SEC_ROLE r, ORG_BRANCH b where r.role_name='ACCOUNTANT' and b.branch_code='BR01';

-- Opening cash journal
declare l_je number;
begin
insert into FIN_JOURNAL_H(je_no, je_date, narration, ref_type, ref_no, status, created_by)
values (PKG_UTIL.next_doc_no('JE'), systimestamp, 'Opening cash balance','OPENING','OPEN-CASH','POSTED','SYSTEM')
returning je_id into l_je;
insert into FIN_JOURNAL_D(je_id, account_id, dr_amount, cr_amount, narration)
select l_je, account_id, 50000, 0, 'Opening cash' from FIN_ACCOUNT where account_code='1110';
insert into FIN_JOURNAL_D(je_id, account_id, dr_amount, cr_amount, narration)
select l_je, account_id, 0, 50000, 'Opening capital' from FIN_ACCOUNT where account_code='3000';
end;
/

commit;
