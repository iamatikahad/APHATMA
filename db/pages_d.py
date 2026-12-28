# -*- coding: utf-8 -*-
import sys; sys.path.insert(0, r'C:\Users\Atik\Videos\APHATMA\db')
from apex_gen import *
from crud_lib import crud

pages=[]

# ============ PAGE 10 COMPANY SETTINGS ============
co=Page(10,'Company Settings','Company Settings','COMPANY')
rc=region('Company Profile','',REG_STD,seq=10,stype='NATIVE_STATIC',source=' ')
co.regions=[rc]
co.items=[item('P10_COMPANY_ID',rc['id'],seq=1,display='NATIVE_HIDDEN',ftmpl=FT_HIDDEN)]
fields=[('COMPANY_NAME','Company Name',True),('LEGAL_NAME','Legal Name',False),
 ('ADDRESS','Address','textarea'),('PHONE','Phone',False),('PHONE2','Phone 2',False),
 ('EMAIL','Email',False),('WEBSITE','Website',False),('TAX_ID','Tax ID',False),
 ('CURRENCY_CODE','Currency Code',False),('CURRENCY_SYMBOL','Currency Symbol',False),
 ('INVOICE_PREFIX','Invoice Prefix',False),('PURCHASE_PREFIX','Purchase Prefix',False),
 ('RETURN_PREFIX','Return Prefix',False),('FOOTER_MESSAGE','Invoice Footer','textarea'),
 ('NEAR_EXPIRY_DAYS','Near Expiry Days (days)',False),('LOW_STOCK_DEFAULT','Default Reorder Level',False)]
for i,(c,l,t) in enumerate(fields):
    it=item('P10_'+c,rc['id'],l,seq=10+i*10)
    if t=='textarea': it.update(display='NATIVE_TEXTAREA',csize=50,ml=2000)
    elif c in ('NEAR_EXPIRY_DAYS','LOW_STOCK_DEFAULT'): it.update(ctype='NUMBER',csize=10,ml=10)
    co.items.append(it)
co.procs=[
 proc('Load Company',"""declare v_rec org_company%rowtype;
begin
  select * into v_rec from org_company where company_id = apharma.pkg_util.company_id();
  :P10_COMPANY_ID := v_rec.company_id;
  :P10_COMPANY_NAME:=v_rec.company_name; :P10_LEGAL_NAME:=v_rec.legal_name;
  :P10_ADDRESS:=v_rec.address; :P10_PHONE:=v_rec.phone; :P10_PHONE2:=v_rec.email;
  :P10_EMAIL:=v_rec.email; :P10_WEBSITE:=v_rec.website; :P10_TAX_ID:=v_rec.tax_id;
  :P10_CURRENCY_CODE:=v_rec.currency_code; :P10_CURRENCY_SYMBOL:=v_rec.currency_symbol;
  :P10_INVOICE_PREFIX:=v_rec.invoice_prefix; :P10_PURCHASE_PREFIX:=v_rec.purchase_prefix;
  :P10_RETURN_PREFIX:=v_rec.return_prefix; :P10_FOOTER_MESSAGE:=v_rec.footer_message;
  :P10_NEAR_EXPIRY_DAYS:=v_rec.near_expiry_days; :P10_LOW_STOCK_DEFAULT:=v_rec.low_stock_default;
exception when no_data_found then null; end;""",seq=5,point='BEFORE_HEADER'),
 proc('Save Company',"""begin
  update org_company set
    company_name=:P10_COMPANY_NAME, legal_name=:P10_LEGAL_NAME, address=:P10_ADDRESS,
    phone=:P10_PHONE, email=:P10_EMAIL, website=:P10_WEBSITE, tax_id=:P10_TAX_ID,
    currency_code=:P10_CURRENCY_CODE, currency_symbol=:P10_CURRENCY_SYMBOL,
    invoice_prefix=:P10_INVOICE_PREFIX, purchase_prefix=:P10_PURCHASE_PREFIX,
    return_prefix=:P10_RETURN_PREFIX, footer_message=:P10_FOOTER_MESSAGE,
    near_expiry_days=:P10_NEAR_EXPIRY_DAYS, low_stock_default=:P10_LOW_STOCK_DEFAULT,
    updated_by=apharma.util_current_username, updated_date=systimestamp
  where company_id = apharma.pkg_util.company_id();
  apex_util.redirect_url('f?p=&APP_ID.:10:&SESSION.');
exception when others then apex_error.add_error(:P10_COMPANY_ID, sqlerrm); raise; end;""",seq=10)]
sb=btn('SAVE',rc['id'],seq=10,action='SUBMIT',alt='Save')
co.buttons=[sb]
pages.append(co)

# ============ PAGE 15 DOC SEQUENCES (browse) ============
ds=Page(15,'Document Sequences','Document Sequences','DOCSEQ')
ds.regions=[region('Sequences',"select doc_type, period, last_value from org_doc_sequence order by doc_type, period",REG_IR)]
pages.append(ds)

# ============ PAGE 40 PURCHASE ENTRY ============
WH_LOV="select warehouse_name, warehouse_id from org_warehouse where status='A' order by warehouse_name"
MED_LOV="select med_name||' - '||nvl(strength,'')||' ['||med_code||']' d, med_id r from med_mst where status='A' order by med_name"
SUP_LOV="select supplier_name, supplier_id from par_supplier where status='A' order by supplier_name"
CART_INIT="if :P40_CART is null then :P40_CART := '[]'; end if;"

pur=Page(40,'Purchase Entry','Purchase Entry','PURCHASE')
# header region
rh=region('Purchase Header','',REG_STD,seq=10,stype='NATIVE_STATIC',source=' ')
pur.regions.append(rh)
pur.items=[
 item('P40_CART',rh['id'],seq=1,display='NATIVE_HIDDEN',ftmpl=FT_HIDDEN),
 item('P40_MSG',rh['id'],seq=2,display='NATIVE_DISPLAY_ONLY',ftmpl=FT_OPT),
 item('P40_SUPPLIER',rh['id'],'Supplier',seq=10,display='NATIVE_POPUP_LOV',lov=SUP_LOV,required=True,csize=40),
 item('P40_PUR_DATE',rh['id'],'Date',seq=20,display='NATIVE_DATE_PICKER_APEX',ctype='VARCHAR2',csize=12),
 item('P40_WAREHOUSE',rh['id'],'Warehouse',seq=30,display='NATIVE_SELECT_LIST',lov=WH_LOV,required=True,csize=35),
 item('P40_NOTES',rh['id'],'Notes',seq=40,display='NATIVE_TEXTAREA',csize=50,ml=1000),
 item('P40_DISCOUNT_TYPE',rh['id'],'Discount Type',seq=50,display='NATIVE_SELECT_LIST',lov="select 'NONE','None' from dual union all select 'PERCENT','Percent %' from dual union all select 'FIXED','Fixed Tk' from dual",csize=15),
 item('P40_DISCOUNT_VALUE',rh['id'],'Discount Value',seq=60,ctype='NUMBER',csize=12,ml=15),
 item('P40_PAID',rh['id'],'Amount Paid',seq=70,ctype='NUMBER',csize=15,ml=18),
 item('P40_PAY_METHOD',rh['id'],'Payment Method',seq=80,display='NATIVE_SELECT_LIST',lov="select 'CASH','Cash' from dual union all select 'BANK','Bank' from dual union all select 'MFS','MFS' from dual union all select 'CARD','Card' from dual",csize=15),
]
# line entry region
rl=region('Add Item','',REG_ITEM,seq=20,stype='NATIVE_STATIC',source=' ')
pur.regions.append(rl)
pur.items+=[
 item('P40_MED',rl['id'],'Medicine',seq=10,display='NATIVE_POPUP_LOV',lov=MED_LOV,required=True,csize=50),
 item('P40_BATCH',rl['id'],'Batch No',seq=20,csize=20,ml=100),
 item('P40_EXPIRY',rl['id'],'Expiry',seq=30,display='NATIVE_DATE_PICKER_APEX',csize=12),
 item('P40_QTY',rl['id'],'Qty',seq=40,ctype='NUMBER',csize=10,ml=12,required=True),
 item('P40_RATE',rl['id'],'Rate',seq=50,ctype='NUMBER',csize=12,ml=15),
 item('P40_DISC',rl['id'],'Line Disc',seq=60,ctype='NUMBER',csize=10,ml=15),
 item('P40_TAX',rl['id'],'Tax',seq=70,ctype='NUMBER',csize=10,ml=15),
]
addb=btn('ADD LINE',rl['id'],seq=90,action='SUBMIT',alt='Add')
pur.buttons.append(addb)
# cart region (PLSQL renders lines)
cart_sql="""declare
  l_cart clob := nvl(:P40_CART,'[]');
  l_i number := 0; l_tot number := 0;
begin
  sys.htp.p('<table class="t-Report-report" style="width:100%"><tr><th>#</th><th>Medicine</th><th>Batch</th><th>Expiry</th><th>Qty</th><th>Rate</th><th>Disc</th><th>Tax</th><th>Total</th><th></th></tr>');
  for r in (select jt.*, rownum rn from json_table(l_cart,'$[*]'
      columns (med_id number path '$.med_id', qty number path '$.qty', rate number path '$.rate',
               batch_no varchar2(100) path '$.batch_no', expiry_date varchar2(10) path '$.expiry_date',
               discount number path '$.discount', tax number path '$.tax')) jt) loop
    l_i := l_i + 1;
    l_tot := l_tot + round(r.qty*r.rate - nvl(r.discount,0) + nvl(r.tax,0),2);
    sys.htp.p('<tr><td>'||l_i||'</td><td>'||nvl((select med_name from med_mst where med_id=r.med_id),'#'||r.med_id)||
      '</td><td>'||nvl(r.batch_no,'-')||'</td><td>'||nvl(r.expiry_date,'-')||'</td><td>'||r.qty||
      '</td><td>'||to_char(r.rate,'FM999,999,990.00')||'</td><td>'||nvl(r.discount,0)||
      '</td><td>'||nvl(r.tax,0)||'</td><td>'||to_char(round(r.qty*r.rate-nvl(r.discount,0)+nvl(r.tax,0),2),'FM999,999,990.00')||
      '</td><td><a href="f?p=&APP_ID.:40:&SESSION.:::DEL:'||l_i||'">Remove</a></td></tr>');
  end loop;
  sys.htp.p('<tr><td colspan="8" style="text-align:right"><b>Estimated Total</b></td><td><b>'||to_char(l_tot,'FM999,999,990.00')||'</b></td><td></td></tr></table>');
  if l_i=0 then sys.htp.p('<p>No items added yet.</p>'); end if;
end;"""
pur.regions.append(plsql_region('Purchase Items',cart_sql,seq=30))
# processes
pur.procs.append(proc('Add Line',"""declare
  l_cart clob := nvl(:P40_CART,'[]');
begin
  :P40_CART := rtrim(l_cart,']') || case when l_cart='[]' then '' else ',' end ||
    json_object('med_id' value :P40_MED,'qty' value :P40_QTY,'rate' value :P40_RATE,
      'batch_no' value :P40_BATCH,'expiry_date' value :P40_EXPIRY,
      'discount' value nvl(:P40_DISC,0),'tax' value nvl(:P40_TAX,0)) || ']';
  :P40_MED:=null; :P40_QTY:=null; :P40_RATE:=null;
  :P40_BATCH:=null; :P40_EXPIRY:=null; :P40_DISC:=null; :P40_TAX:=null;
end;""",seq=10,when_btn=addb['id']))
# fix field names -> med_id etc map
# DEL process
delb=btn('DEL',None,seq=1)  # link-based, no button needed
pur.procs.append(proc('Delete Line',"""declare
  l_cart clob := nvl(:P40_CART,'[]'); l_new clob := '['; l_first boolean := true;
begin
  for r in (select jt.*, rownum rn from json_table(l_cart,'$[*]'
      columns (med_id number path '$.med_id', qty number path '$.qty', rate number path '$.rate',
               batch_no varchar2(100) path '$.batch_no', expiry_date varchar2(10) path '$.expiry_date',
               discount number path '$.discount', tax number path '$.tax')) jt) loop
    if r.rn <> to_number(:P40_DEL) then
      if not l_first then l_new := l_new||','; end if; l_first:=false;
      l_new := l_new || json_object('med_id' value r.med_id,'qty' value r.qty,'rate' value r.rate,
        'batch_no' value r.batch_no,'expiry_date' value r.expiry_date,'discount' value r.discount,'tax' value r.tax);
    end if;
  end loop;
  :P40_CART := l_new||']';
  apex_util.redirect_url('f?p=&APP_ID.:40:&SESSION.');
end;""",seq=5,point='BEFORE_HEADER'))
# hidden DEL item
pur.items.append(item('P40_DEL',rh['id'],seq=3,display='NATIVE_HIDDEN',ftmpl=FT_HIDDEN))
# confirm process
cfb=btn('CONFIRM PURCHASE',rh['id'],seq=90,action='SUBMIT',alt='Confirm')
pur.buttons.append(cfb)
pur.procs.append(proc('Confirm Purchase',"""declare
  l_pur number; l_paid number; l_net number := 0; l_i number := 0;
  l_pay clob;
begin
  if :P40_SUPPLIER is null or :P40_WAREHOUSE is null then
    apex_error.add_error(:P40_MSG,'Supplier and Warehouse are required.'); return;
  end if;
  -- compute net estimate
  for r in (select jt.* from json_table(nvl(:P40_CART,'[]'),'$[*]'
      columns (med_id number path '$.med_id', qty number path '$.qty', rate number path '$.rate',
               discount number path '$.discount', tax number path '$.tax')) jt) loop
    l_net := l_net + round(r.qty*nvl(r.rate,0)-nvl(r.discount,0)+nvl(r.tax,0),2);
  end loop;
  l_paid := least(nvl(:P40_PAID,0), l_net);
  insert into pur_header(supplier_id,branch_id,warehouse_id,pur_date,status,discount_type,
      discount_value,notes,created_by)
  values (:P40_SUPPLIER,(select branch_id from org_warehouse where warehouse_id=:P40_WAREHOUSE),
      :P40_WAREHOUSE,nvl(to_date(:P40_PUR_DATE,'YYYY-MM-DD'),systimestamp),'DRAFT',
      nvl(:P40_DISCOUNT_TYPE,'NONE'),nvl(:P40_DISCOUNT_VALUE,0),:P40_NOTES,
      apharma.util_current_username) returning pur_id into l_pur;
  insert into pur_detail(pur_id,med_id,batch_no,expiry_date,qty,purchase_rate,discount,tax)
  select l_pur, jt.med_id, jt.batch_no, to_date(jt.expiry_date,'YYYY-MM-DD'), jt.qty,
         jt.rate, nvl(jt.discount,0), nvl(jt.tax,0)
    from json_table(nvl(:P40_CART,'[]'),'$[*]'
      columns (med_id number path '$.med_id', qty number path '$.qty', rate number path '$.rate',
               batch_no varchar2(100) path '$.batch_no', expiry_date varchar2(10) path '$.expiry_date',
               discount number path '$.discount', tax number path '$.tax')) jt
   where jt.med_id is not null and jt.qty>0;
  l_pay := json_array(json_object('method' value nvl(:P40_PAY_METHOD,'CASH'),'amount' value l_paid));
  apharma.pkg_purchase.confirm_purchase(l_pur, l_pay, apharma.util_current_username);
  :P40_MSG := 'Purchase confirmed.';
  :P40_CART := '[]';
  apex_util.redirect_url('f?p=&APP_ID.:40:&SESSION.');
exception when others then
  apex_error.add_error(:P40_MSG, sqlerrm); raise;
end;""",seq=100,when_btn=cfb['id']))
# init cart + recent purchases list
pur.procs.insert(0,proc('Init Cart',CART_INIT,seq=1,point='BEFORE_HEADER'))
pur.regions.append(region('Recent Purchases',"select pur_no, supplier_id, pur_date, status, net_amount, paid_amount, due_amount from pur_header order by pur_id desc fetch first 20 rows only",REG_IR,seq=40))
pages.append(pur)

# ============ PAGE 41 PURCHASE LIST ============
pl=Page(41,'Purchases','Purchases','PURCHASES')
pl.regions=[region('Purchases',"select h.pur_id, h.pur_no, s.supplier_name, h.pur_date, h.status, h.net_amount, h.paid_amount, h.due_amount from pur_header h left join par_supplier s on s.supplier_id=h.supplier_id order by h.pur_id desc",REG_IR)]
pl.buttons=[btn('NEW PURCHASE',pl.regions[0]['id'],seq=10,action='REDIRECT_URL',redirect='f?p=&APP_ID.:40:&SESSION.',alt='New')]
pages.append(pl)

emit(pages,'g04_trans1.sql')
print('trans1:',len(pages),'pages')
