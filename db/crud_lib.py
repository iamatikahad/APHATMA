# -*- coding: utf-8 -*-
import sys; sys.path.insert(0, r'C:\Users\Atik\Videos\APHATMA\db')
from apex_gen import *

# ============================================================
# Single-page CRUD: select record (LOV) + form + browse list
# Item names are page-prefixed: P<pid>_<COL>
# ============================================================
def crud(pid, title, alias, table, cols, pk, order_by=None, where='',
         picker='POPUP', delete_guard=True, browse=True, form_cols=None,
         extra_load_where=''):
    p = Page(pid, title, title, alias)
    pre = f'P{pid}_'
    namecol = next((c['c'] for c in cols if c.get('pick')), cols[0]['c'])
    lovsql = f"select {namecol} d, {pk} r from {table} {where} order by {namecol}"
    # region 1: picker
    rp = region('Select Record','',REG_ITEM,seq=5,stype='NATIVE_STATIC',source=' ')
    p.regions.append(rp)
    pk_it = item(pre+'REC_ID', rp['id'], 'Record', seq=10,
                 display=('NATIVE_SELECT_LIST' if picker=='LIST' else 'NATIVE_POPUP_LOV'),
                 lov=lovsql, ctype='NUMBER', csize=40, ml=4000)
    p.items.append(pk_it)
    p.buttons.append(btn('LOAD', rp['id'], seq=20, action='SUBMIT', alt='Load'))
    p.buttons.append(btn('NEW', rp['id'], seq=30, action='RESET', alt='New'))
    # region 2: details form
    rd = region('Details','',REG_STD,seq=10,stype='NATIVE_STATIC',source=' ')
    p.regions.append(rd)
    fc = form_cols or cols
    names=[]; cdefs=[]; vals=[]
    for i,c in enumerate(fc):
        if c.get('hide'): continue
        it=item(pre+c['c'].upper(), rd['id'], c.get('l',c['c']), seq=10+i*10,
                required=c.get('req'), maxlength=c.get('ml',4000))
        t=c.get('t','text')
        if c.get('ctype'): it['ctype']=c['ctype']
        if t=='number': it.update(ctype='NUMBER',csize=15,ml=22)
        elif t=='date': it.update(display='NATIVE_DATE_PICKER_APEX',ctype='VARCHAR2')
        elif t=='textarea': it.update(display='NATIVE_TEXTAREA',csize=50,ml=c.get('ml',4000))
        elif t=='select': it.update(display='NATIVE_SELECT_LIST',lov=c['lov'],ctype=c.get('ctype','NUMBER'),csize=35)
        elif t=='checkbox': it.update(display='NATIVE_SELECT_LIST',
            lov="select 'Y','Yes' from dual union all select 'N','No' from dual",ctype='VARCHAR2',csize=10)
        elif t=='password': it.update(display='NATIVE_PASSWORD',ctype='VARCHAR2',ml=100)
        if c.get('ph'): it['ph']=c['ph']
        if c.get('cols'): it['cols']=c['cols']
        p.items.append(it)
        names.append(c['c']); cdefs.append(c)
        vals.append(':'+pre+c['c'].upper())
    nonpk=[c for c in fc if c['c']!=pk and not c.get('hide')]
    loads=''.join(f" :{pre}{c['c'].upper()} := v_rec.{c['c']};" for c in nonpk)
    lw = (where.split('where')[-1].strip() if where else '')
    if lw: lw=' and '+lw
    if extra_load_where: lw += ' and '+extra_load_where
    p.procs.append(proc('Load Row',f"""declare
  v_rec {table}%rowtype;
begin
  if :{pre}REC_ID is not null then
    select * into v_rec from {table} where {pk} = :{pre}REC_ID{lw};
    {loads}
  end if;
exception when no_data_found then null; end;""",seq=5,point='BEFORE_HEADER'))
    ins_cols=', '.join(names); ins_vals=', '.join(vals)
    upd_sets=', '.join(f"{c['c']} = :{pre}{c['c'].upper()}" for c in cdefs if c['c']!=pk)
    save_btn=btn('SAVE',rd['id'],seq=10,action='SUBMIT',alt='Save')
    p.buttons.append(save_btn)
    p.procs.append(proc('Save',f"""begin
  if :{pre}REC_ID is null then
    insert into {table} ({ins_cols}) values ({ins_vals});
  else
    update {table} set {upd_sets} where {pk} = :{pre}REC_ID;
  end if;
  apex_util.redirect_url('f?p=&APP_ID.:{pid}:&SESSION.');
exception when others then
  apex_error.add_error(:{pre}REC_ID, sqlerrm); raise;
end;""",seq=20,when_btn=save_btn['id']))
    if delete_guard:
        del_btn=btn('DELETE',rd['id'],seq=30,action='SUBMIT',alt='Delete',tmpl=BT_ICON,pos='NEXT')
        p.buttons.append(del_btn)
        p.procs.append(proc('Delete',f"""begin
  delete from {table} where {pk} = :{pre}REC_ID;
  apex_util.redirect_url('f?p=&APP_ID.:{pid}:&SESSION.::P{pid}_REC_ID:');
exception when others then
  if sqlcode = -2292 then
    apex_error.add_error(:{pre}REC_ID,'Record is referenced by other data and cannot be deleted.');
  else raise; end if;
end;""",seq=30,when_btn=del_btn['id']))
    if browse:
        sel=', '.join(c['c'] for c in cols)
        sq=f"select {sel} from {table} {where}"
        if order_by: sq+=f" order by {order_by}"
        p.regions.append(region('All Records',sq,REG_IR,seq=20))
    return p
