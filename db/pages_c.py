# -*- coding: utf-8 -*-
import sys; sys.path.insert(0, r'C:\Users\Atik\Videos\APHATMA\db')
from apex_gen import *
from crud_lib import crud

Y_N = "select 'Y','Yes' from dual union all select 'N','No' from dual"
ST = "select 'A','Active' from dual union all select 'I','Inactive' from dual"

pages=[]
def add(p): pages.append(p) if isinstance(p,Page) else pages.extend(p)

# ---- Organization ----
add(crud(11,'Branches','ORG-BRANCH','org_branch',[
 dict(c='BRANCH_ID',l='Branch ID',t='number',req=True),
 dict(c='BRANCH_CODE',l='Code',req=True,ml=20),
 dict(c='BRANCH_NAME',l='Branch Name',req=True,pick=True,ml=200),
 dict(c='ADDRESS',l='Address',t='textarea',ml=1000),
 dict(c='PHONE',l='Phone',ml=50),
 dict(c='EMAIL',l='Email',ml=200),
 dict(c='IS_HEAD',l='Head Office',t='checkbox'),
 dict(c='STATUS',l='Status',t='select',lov=ST),
],'BRANCH_ID',order_by='BRANCH_NAME',picker='LIST'))

add(crud(13,'Warehouses','ORG-WAREHOUSE','org_warehouse',[
 dict(c='WAREHOUSE_ID',l='Warehouse ID',t='number',req=True),
 dict(c='BRANCH_ID',l='Branch',t='select',req=True,lov="select branch_name, branch_id from org_branch order by branch_name",pick=True),
 dict(c='WAREHOUSE_CODE',l='Code',ml=20),
 dict(c='WAREHOUSE_NAME',l='Name',req=True,ml=200),
 dict(c='IS_DEFAULT',l='Default',t='checkbox'),
 dict(c='STATUS',l='Status',t='select',lov=ST),
],'WAREHOUSE_ID',order_by='WAREHOUSE_NAME',picker='POPUP'))

# ---- Medicines & masters ----
add(crud(20,'Medicines','MED-MEDICINE','med_mst',[
 dict(c='MED_ID',l='ID',t='number'),
 dict(c='MED_CODE',l='Code',ml=50),
 dict(c='BARCODE',l='Barcode',ml=100),
 dict(c='MED_NAME',l='Medicine Name',req=True,pick=True,ml=300),
 dict(c='GENERIC_NAME',l='Generic Name',ml=300),
 dict(c='MANUFACTURER_ID',l='Manufacturer',t='select',lov="select manufacturer_name, manufacturer_id from med_manufacturer order by manufacturer_name",ctype='NUMBER',csize=35),
 dict(c='CATEGORY_ID',l='Category',t='select',lov="select category_name, category_id from med_category order by category_name",ctype='NUMBER',csize=35),
 dict(c='STRENGTH',l='Strength',ml=100),
 dict(c='DOSAGE_FORM_ID',l='Dosage Form',t='select',lov="select dosage_form, dosage_form_id from med_dosage_form order by dosage_form",ctype='NUMBER',csize=35),
 dict(c='UNIT_ID',l='Unit',t='select',lov="select unit_name, unit_id from med_unit order by unit_name",ctype='NUMBER',csize=35),
 dict(c='PURCHASE_PRICE',l='Purchase Price',t='number'),
 dict(c='SALE_PRICE',l='Sale Price',t='number',req=True),
 dict(c='REORDER_LEVEL',l='Reorder Level',t='number'),
 dict(c='DESCRIPTION',l='Description',t='textarea',ml=2000),
 dict(c='STATUS',l='Status',t='select',lov=ST),
],'MED_ID',order_by='MED_NAME',picker='POPUP'))

add(crud(22,'Manufacturers','MED-MANUFACTURER','med_manufacturer',[
 dict(c='MANUFACTURER_ID',l='ID',t='number'),
 dict(c='MANUFACTURER_NAME',l='Name',req=True,pick=True,ml=300),
 dict(c='CONTACT_PERSON',l='Contact Person',ml=200),
 dict(c='PHONE',l='Phone',ml=50),
 dict(c='EMAIL',l='Email',ml=200),
 dict(c='ADDRESS',l='Address',t='textarea',ml=1000),
 dict(c='STATUS',l='Status',t='select',lov=ST),
],'MANUFACTURER_ID',order_by='MANUFACTURER_NAME'))

add(crud(24,'Categories','MED-CATEGORY','med_category',[
 dict(c='CATEGORY_ID',l='ID',t='number'),
 dict(c='CATEGORY_NAME',l='Category Name',req=True,pick=True,ml=200),
 dict(c='DESCRIPTION',l='Description',t='textarea',ml=1000),
 dict(c='STATUS',l='Status',t='select',lov=ST),
],'CATEGORY_ID',order_by='CATEGORY_NAME'))

add(crud(26,'Dosage Forms','MED-DOSAGE','med_dosage_form',[
 dict(c='DOSAGE_FORM_ID',l='ID',t='number'),
 dict(c='DOSAGE_FORM',l='Dosage Form',req=True,pick=True,ml=100),
 dict(c='DESCRIPTION',l='Description',t='textarea',ml=1000),
],'DOSAGE_FORM_ID',order_by='DOSAGE_FORM'))

add(crud(28,'Units','MED-UNIT','med_unit',[
 dict(c='UNIT_ID',l='ID',t='number'),
 dict(c='UNIT_NAME',l='Unit Name',req=True,pick=True,ml=100),
 dict(c='DESCRIPTION',l='Description',t='textarea',ml=1000),
],'UNIT_ID',order_by='UNIT_NAME'))

# ---- Parties ----
add(crud(30,'Customers','PAR-CUSTOMER','par_customer',[
 dict(c='CUSTOMER_ID',l='ID',t='number'),
 dict(c='CUSTOMER_CODE',l='Code',ml=50),
 dict(c='CUSTOMER_NAME',l='Customer Name',req=True,pick=True,ml=300),
 dict(c='PHONE',l='Phone',ml=50),
 dict(c='PHONE2',l='Phone 2',ml=50),
 dict(c='EMAIL',l='Email',ml=200),
 dict(c='ADDRESS',l='Address',t='textarea',ml=1000),
 dict(c='OPENING_BALANCE',l='Opening Balance',t='number'),
 dict(c='OPENING_DATE',l='Opening Date',t='date'),
 dict(c='STATUS',l='Status',t='select',lov=ST),
],'CUSTOMER_ID',order_by='CUSTOMER_NAME',picker='POPUP'))

add(crud(32,'Suppliers','PAR-SUPPLIER','par_supplier',[
 dict(c='SUPPLIER_ID',l='ID',t='number'),
 dict(c='SUPPLIER_CODE',l='Code',ml=50),
 dict(c='SUPPLIER_NAME',l='Supplier Name',req=True,pick=True,ml=300),
 dict(c='CONTACT_PERSON',l='Contact Person',ml=200),
 dict(c='PHONE',l='Phone',ml=50),
 dict(c='PHONE2',l='Phone 2',ml=50),
 dict(c='EMAIL',l='Email',ml=200),
 dict(c='ADDRESS',l='Address',t='textarea',ml=1000),
 dict(c='OPENING_BALANCE',l='Opening Balance',t='number'),
 dict(c='OPENING_DATE',l='Opening Date',t='date'),
 dict(c='OPENING_TYPE',l='Opening Type',t='select',lov="select 'RECEIVABLE','Receivable' from dual union all select 'PAYABLE','Payable' from dual"),
 dict(c='STATUS',l='Status',t='select',lov=ST),
],'SUPPLIER_ID',order_by='SUPPLIER_NAME',picker='POPUP'))

# ---- Finance masters ----
add(crud(98,'Chart of Accounts','FIN-ACCOUNT','fin_account',[
 dict(c='ACCOUNT_ID',l='ID',t='number'),
 dict(c='ACCOUNT_CODE',l='Code',req=True,ml=50,pick=True),
 dict(c='ACCOUNT_NAME',l='Account Name',req=True,ml=300),
 dict(c='ACCOUNT_TYPE',l='Type',t='select',lov="select x,v from (select 'ASSET' x,'Asset' v from dual union all select 'LIABILITY','Liability' from dual union all select 'EQUITY','Equity' from dual union all select 'INCOME','Income' from dual union all select 'EXPENSE','Expense' from dual)"),
 dict(c='SUB_TYPE',l='Sub Type',ml=100),
 dict(c='IS_GROUP',l='Group',t='checkbox'),
 dict(c='STATUS',l='Status',t='select',lov=ST),
],'ACCOUNT_ID',order_by='ACCOUNT_CODE'))

add(crud(116,'Expense Categories','FIN-EXPCAT','fin_expense_category',[
 dict(c='EXP_CAT_ID',l='ID',t='number'),
 dict(c='CAT_NAME',l='Category',req=True,pick=True,ml=200),
 dict(c='GL_ACCOUNT_ID',l='GL Account',t='select',lov="select account_name, account_id from fin_account where status='A' order by account_name",ctype='NUMBER'),
 dict(c='STATUS',l='Status',t='select',lov=ST),
],'EXP_CAT_ID',order_by='CAT_NAME'))

# ---- Security masters ----
add(crud(112,'Roles','SEC-ROLE','sec_role',[
 dict(c='ROLE_ID',l='ID',t='number'),
 dict(c='ROLE_NAME',l='Role Name',req=True,pick=True,ml=100),
 dict(c='DESCRIPTION',l='Description',t='textarea',ml=1000),
],'ROLE_ID',order_by='ROLE_NAME'))

add(crud(114,'Permissions','SEC-PERM','sec_permission',[
 dict(c='PERM_ID',l='ID',t='number'),
 dict(c='PERM_CODE',l='Code',req=True,ml=100),
 dict(c='PERM_NAME',l='Name',req=True,ml=300),
 dict(c='MODULE',l='Module',ml=100),
],'PERM_ID',order_by='MODULE, PERM_CODE',delete_guard=False))

emit([p for p in pages if p.pid in (30,32)],'g03b_parties.sql')
print('masters:',len(pages),'pages')
