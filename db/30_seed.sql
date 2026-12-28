set define off verify off feedback on
--------------------------------------------------------------------------------
-- A Pharma ERP - seed / master data
--------------------------------------------------------------------------------

-- Company (single row)
insert into ORG_COMPANY(company_name, legal_name, address, phone, email,
                        tax_id, currency_code, currency_symbol,
                        invoice_prefix, purchase_prefix, return_prefix,
                        footer_message, near_expiry_days, low_stock_default, created_by)
values ('A Pharma ERP', 'A Pharma Pharmacy Ltd.',
        '123 Pharmacy Street, Dhaka', '+880-2-0000000', 'info@apharma.com',
        'TIN-000000000', 'BDT', '৳',
        'INV-','PUR-','SR-',
        'Thank you for shopping with A Pharma! Get well soon.',
        90, 10, 'SYSTEM');

-- Branches
insert into ORG_BRANCH(branch_code, branch_name, address, phone, is_head, created_by)
values ('BR01','Main Branch','123 Pharmacy Street, Dhaka','+880-2-0000000','Y','SYSTEM');

insert into ORG_BRANCH(branch_code, branch_name, address, phone, is_head, created_by)
values ('BR02','City Branch','45 City Center, Dhaka','+880-2-0000001','N','SYSTEM');

-- Warehouses
insert into ORG_WAREHOUSE(branch_id, warehouse_code, warehouse_name, is_default, created_by)
select branch_id,'WH01','Main Store',
       case when branch_code='BR01' then 'Y' else 'N' end,'SYSTEM'
  from ORG_BRANCH where branch_code='BR01';
insert into ORG_WAREHOUSE(branch_id, warehouse_code, warehouse_name, is_default, created_by)
select branch_id,'WH02','City Store',
       case when branch_code='BR02' then 'Y' else 'N' end,'SYSTEM'
  from ORG_BRANCH where branch_code='BR02';

-- Units
insert into MED_UNIT(unit_name, description) values ('Strip','Strip of tablets/capsules');
insert into MED_UNIT(unit_name, description) values ('Box','Box');
insert into MED_UNIT(unit_name, description) values ('Piece','Piece / Unit');
insert into MED_UNIT(unit_name, description) values ('Bottle','Bottle');
insert into MED_UNIT(unit_name, description) values ('Tube','Tube');
insert into MED_UNIT(unit_name, description) values ('Vial','Vial / Ampoule');
insert into MED_UNIT(unit_name, description) values ('Sachet','Sachet');

-- Dosage forms
insert into MED_DOSAGE_FORM(dosage_form, description) values ('Tablet','Oral tablet');
insert into MED_DOSAGE_FORM(dosage_form, description) values ('Capsule','Oral capsule');
insert into MED_DOSAGE_FORM(dosage_form, description) values ('Syrup','Oral liquid');
insert into MED_DOSAGE_FORM(dosage_form, description) values ('Injection','Injectable');
insert into MED_DOSAGE_FORM(dosage_form, description) values ('Cream','Topical cream');
insert into MED_DOSAGE_FORM(dosage_form, description) values ('Ointment','Topical ointment');
insert into MED_DOSAGE_FORM(dosage_form, description) values ('Drops','Eye/Ear drops');
insert into MED_DOSAGE_FORM(dosage_form, description) values ('Inhaler','Inhalation');
insert into MED_DOSAGE_FORM(dosage_form, description) values ('Sachet','Oral powder sachet');
insert into MED_DOSAGE_FORM(dosage_form, description) values ('Suppository','Rectal/vaginal');

-- Medicine categories
insert into MED_CATEGORY(category_name, description) values ('Analgesic','Pain relief');
insert into MED_CATEGORY(category_name, description) values ('Antibiotic','Anti-infective');
insert into MED_CATEGORY(category_name, description) values ('Antacid','Acidity / antacid');
insert into MED_CATEGORY(category_name, description) values ('Antihistamine','Allergy');
insert into MED_CATEGORY(category_name, description) values ('Antipyretic','Fever');
insert into MED_CATEGORY(category_name, description) values ('Cardiac','Heart related');
insert into MED_CATEGORY(category_name, description) values ('Cough & Cold','Respiratory');
insert into MED_CATEGORY(category_name, description) values ('Dermatology','Skin');
insert into MED_CATEGORY(category_name, description) values ('Diabetes','Anti-diabetic');
insert into MED_CATEGORY(category_name, description) values ('Gastrointestinal','Digestion');
insert into MED_CATEGORY(category_name, description) values ('Multivitamin','Vitamins & supplements');
insert into MED_CATEGORY(category_name, description) values ('Ophthalmic','Eye drops');
insert into MED_CATEGORY(category_name, description) values ('ORS','Oral rehydration');

-- Manufacturers
insert into MED_MANUFACTURER(manufacturer_name, contact_person, phone) values ('Square Pharmaceuticals','Info','+880-2-0000002');
insert into MED_MANUFACTURER(manufacturer_name, contact_person, phone) values ('Beximco Pharmaceuticals','Info','+880-2-0000003');
insert into MED_MANUFACTURER(manufacturer_name, contact_person, phone) values ('ACI Limited','Info','+880-2-0000004');
insert into MED_MANUFACTURER(manufacturer_name, contact_person, phone) values ('Incepta Pharmaceuticals','Info','+880-2-0000005');
insert into MED_MANUFACTURER(manufacturer_name, contact_person, phone) values ('Renata Limited','Info','+880-2-0000006');
insert into MED_MANUFACTURER(manufacturer_name, contact_person, phone) values ('General Pharma','Info','+880-2-0000007');

--------------------------------------------------------------------------------
-- Chart of Accounts
--------------------------------------------------------------------------------
insert all
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('1000','Assets','ASSET',null,'Y','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('1100','Current Assets','ASSET',null,'Y','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('1110','Cash on Hand','ASSET','CASH','N','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('1120','Bank Account','ASSET','BANK','N','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('1130','Accounts Receivable','ASSET','AR','N','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('1140','Supplier Advances','ASSET','ADVANCE','N','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('1200','Inventory','ASSET','INVENTORY','N','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('2000','Liabilities','LIABILITY',null,'Y','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('2100','Accounts Payable','LIABILITY','AP','N','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('2200','Customer Advances','LIABILITY','CADV','N','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('3000','Equity','EQUITY','CAPITAL','N','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('3100','Retained Earnings','EQUITY','RE','N','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('4000','Income','INCOME',null,'Y','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('4100','Sales Income','INCOME','SALES','N','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('5000','Expenses','EXPENSE',null,'Y','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('5100','Cost of Goods Sold','EXPENSE','COGS','N','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('5200','Operating Expenses','EXPENSE','EXPENSE','N','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('5210','Rent Expense','EXPENSE','EXP_RENT','N','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('5220','Salary Expense','EXPENSE','EXP_SALARY','N','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('5230','Utilities Expense','EXPENSE','EXP_UTIL','N','SYSTEM')
  into FIN_ACCOUNT(account_code, account_name, account_type, sub_type, is_group, created_by) values ('5240','Miscellaneous Expense','EXPENSE','EXP_MISC','N','SYSTEM')
select * from dual;

-- Expense categories
insert into FIN_EXPENSE_CATEGORY(cat_name, gl_account_id, status)
select 'Rent', account_id,'A' from FIN_ACCOUNT where account_code='5210';
insert into FIN_EXPENSE_CATEGORY(cat_name, gl_account_id, status)
select 'Salary', account_id,'A' from FIN_ACCOUNT where account_code='5220';
insert into FIN_EXPENSE_CATEGORY(cat_name, gl_account_id, status)
select 'Utilities', account_id,'A' from FIN_ACCOUNT where account_code='5230';
insert into FIN_EXPENSE_CATEGORY(cat_name, gl_account_id, status)
select 'Miscellaneous', account_id,'A' from FIN_ACCOUNT where account_code='5240';

--------------------------------------------------------------------------------
-- Roles & permissions
--------------------------------------------------------------------------------
insert all
  into SEC_ROLE(role_name, description) values ('ADMIN','Full system administrator')
  into SEC_ROLE(role_name, description) values ('MANAGER','Branch/store manager')
  into SEC_ROLE(role_name, description) values ('PHARMACIST','Pharmacist - medicines & inventory')
  into SEC_ROLE(role_name, description) values ('CASHIER','POS cashier')
  into SEC_ROLE(role_name, description) values ('ACCOUNTANT','Accounts & finance')
select * from dual;

insert all
  into SEC_PERMISSION(perm_code, perm_name, module) values ('DASHBOARD.VIEW','View dashboard','DASHBOARD')
  into SEC_PERMISSION(perm_code, perm_name, module) values ('POS.ACCESS','Use POS / sales','POS')
  into SEC_PERMISSION(perm_code, perm_name, module) values ('POS.DISCOUNT','Apply any discount in POS','POS')
  into SEC_PERMISSION(perm_code, perm_name, module) values ('POS.CANCEL','Cancel sales','POS')
  into SEC_PERMISSION(perm_code, perm_name, module) values ('SALES.VIEW','View sales reports','SALES')
  into SEC_PERMISSION(perm_code, perm_name, module) values ('SALES.RETURN','Process sales returns','SALES')
  into SEC_PERMISSION(perm_code, perm_name, module) values ('PURCHASE.MANAGE','Create/confirm purchases','PURCHASE')
  into SEC_PERMISSION(perm_code, perm_name, module) values ('MEDICINE.MANAGE','Manage medicine master','MEDICINE')
  into SEC_PERMISSION(perm_code, perm_name, module) values ('INVENTORY.MANAGE','Stock adjust/transfer','INVENTORY')
  into SEC_PERMISSION(perm_code, perm_name, module) values ('INVENTORY.VIEW','View stock reports','INVENTORY')
  into SEC_PERMISSION(perm_code, perm_name, module) values ('PARTY.MANAGE','Manage customers & suppliers','PARTY')
  into SEC_PERMISSION(perm_code, perm_name, module) values ('FINANCE.MANAGE','Journal, expenses, accounts','FINANCE')
  into SEC_PERMISSION(perm_code, perm_name, module) values ('FINANCE.VIEW','View financial reports','FINANCE')
  into SEC_PERMISSION(perm_code, perm_name, module) values ('ORG.MANAGE','Company/branch/warehouse settings','ORG')
  into SEC_PERMISSION(perm_code, perm_name, module) values ('SECURITY.MANAGE','Users & roles','SECURITY')
  into SEC_PERMISSION(perm_code, perm_name, module) values ('REPORTS.VIEW','View all reports','REPORTS')
select * from dual;

-- role -> permission mapping
insert into SEC_ROLE_PERMISSION(role_id, perm_id)
select r.role_id, p.perm_id
  from SEC_ROLE r, SEC_PERMISSION p
 where r.role_name='ADMIN';  -- admin gets everything

insert into SEC_ROLE_PERMISSION(role_id, perm_id)
select r.role_id, p.perm_id
  from SEC_ROLE r, SEC_PERMISSION p
 where r.role_name='MANAGER'
   and p.perm_code in ('DASHBOARD.VIEW','POS.ACCESS','POS.DISCOUNT','POS.CANCEL',
                       'SALES.VIEW','SALES.RETURN','PURCHASE.MANAGE','MEDICINE.MANAGE',
                       'INVENTORY.MANAGE','INVENTORY.VIEW','PARTY.MANAGE',
                       'FINANCE.VIEW','REPORTS.VIEW');

insert into SEC_ROLE_PERMISSION(role_id, perm_id)
select r.role_id, p.perm_id
  from SEC_ROLE r, SEC_PERMISSION p
 where r.role_name='PHARMACIST'
   and p.perm_code in ('DASHBOARD.VIEW','POS.ACCESS','MEDICINE.MANAGE',
                       'INVENTORY.MANAGE','INVENTORY.VIEW','PARTY.MANAGE','REPORTS.VIEW');

insert into SEC_ROLE_PERMISSION(role_id, perm_id)
select r.role_id, p.perm_id
  from SEC_ROLE r, SEC_PERMISSION p
 where r.role_name='CASHIER'
   and p.perm_code in ('DASHBOARD.VIEW','POS.ACCESS','SALES.VIEW','SALES.RETURN','REPORTS.VIEW');

insert into SEC_ROLE_PERMISSION(role_id, perm_id)
select r.role_id, p.perm_id
  from SEC_ROLE r, SEC_PERMISSION p
 where r.role_name='ACCOUNTANT'
   and p.perm_code in ('DASHBOARD.VIEW','FINANCE.MANAGE','FINANCE.VIEW',
                       'PARTY.MANAGE','SALES.VIEW','REPORTS.VIEW');

--------------------------------------------------------------------------------
-- Users (password = role name lowercase for defaults; change after first login)
--------------------------------------------------------------------------------
insert into SEC_USER(username, password_hash, full_name, role_id, branch_id, created_by)
select 'admin', PKG_UTIL.hash_password('admin123'), 'System Administrator', r.role_id, b.branch_id, 'SYSTEM'
  from SEC_ROLE r, ORG_BRANCH b
 where r.role_name='ADMIN' and b.branch_code='BR01';

insert into SEC_USER(username, password_hash, full_name, role_id, branch_id, created_by)
select 'manager', PKG_UTIL.hash_password('manager123'), 'Store Manager', r.role_id, b.branch_id, 'SYSTEM'
  from SEC_ROLE r, ORG_BRANCH b
 where r.role_name='MANAGER' and b.branch_code='BR01';

insert into SEC_USER(username, password_hash, full_name, role_id, branch_id, created_by)
select 'cashier', PKG_UTIL.hash_password('cashier123'), 'POS Cashier', r.role_id, b.branch_id, 'SYSTEM'
  from SEC_ROLE r, ORG_BRANCH b
 where r.role_name='CASHIER' and b.branch_code='BR01';

insert into SEC_USER(username, password_hash, full_name, role_id, branch_id, created_by)
select 'pharmacist', PKG_UTIL.hash_password('pharma123'), 'Pharmacist', r.role_id, b.branch_id, 'SYSTEM'
  from SEC_ROLE r, ORG_BRANCH b
 where r.role_name='PHARMACIST' and b.branch_code='BR01';

insert into SEC_USER(username, password_hash, full_name, role_id, branch_id, created_by)
select 'accountant', PKG_UTIL.hash_password('acc123'), 'Accountant', r.role_id, b.branch_id, 'SYSTEM'
  from SEC_ROLE r, ORG_BRANCH b
 where r.role_name='ACCOUNTANT' and b.branch_code='BR01';

-- Opening cash in cash account (journal)
declare l_je number;
begin
insert into FIN_JOURNAL_H(je_no, je_date, narration, ref_type, ref_no, status, created_by)
values (PKG_UTIL.next_doc_no('JE'), systimestamp, 'Opening cash balance','OPENING','OPEN-CASH','POSTED','SYSTEM')
returning je_id into l_je;

insert into FIN_JOURNAL_D(je_id, account_id, dr_amount, cr_amount, narration)
select l_je, account_id, 50000, 0, 'Opening cash'
  from FIN_ACCOUNT where account_code='1110';
insert into FIN_JOURNAL_D(je_id, account_id, dr_amount, cr_amount, narration)
select l_je, account_id, 0, 50000, 'Opening capital'
  from FIN_ACCOUNT where account_code='3000';
end;
/

commit;
