# -*- coding: utf-8 -*-
import sys; sys.path.insert(0, r'C:\Users\Atik\Videos\APHATMA\db')
from apex_gen import *

# ============ shared SQL snippets ============
U = "apharma."   # schema prefix (app owner is APHARMA; schema name lowercase in DB links fine unquoted)

def lov(sql): return sql

# ============================================================
# CRUD pair generator
# ============================================================
def crud(pid, title, alias, table, cols, pk, order_by=None, where='', form_where='',
         extra_list_cols='', delete_guard=None, read_only=False, search_item=False):
    """cols: list of dicts: c=column, l=label, t=type(text,number,date,textarea,select,password),
       lov=sql, req=bool, ctype=VARCHAR2/NUMBER/DATE, def=default expr, hide_in_form"""
    # ---------- list page ----------
    lp = Page(pid, title, title, alias+'-LIST')
    sel = ", ".join(c['c'] for c in cols)
    sql = f"select {sel} {extra_list_cols} from {table} {where}"
    if order_by: sql += f" order by {order_by}"
    lp.regions=[region('List', sql, REG_IR, seq=10)]
    lp.buttons=[btn('NEW', lp.regions[0]['id'], seq=10, action='REDIRECT',
                    redirect=f"f?p=&APP_ID.:{pid+1}:&SESSION.", alt='New')]
    # ---------- form page ----------
    fp = Page(pid+1, title+' Form', title, alias+'-FORM')
    rg = region('Details','',REG_STD,seq=10,stype='NATIVE_STATIC',source=' ')
    fp.regions=[rg]
    fp.items.append(item('P_ID',rg['id'],seq=1,display='NATIVE_HIDDEN',ftmpl=FT_HIDDEN))
    setparts=[]; valparts=[]; names=[]
    for i,c in enumerate(cols):
        it=item('P_'+c['c'].upper(),rg['id'],c.get('l',c['c']),seq=10+i*10,
                required=c.get('req'), maxlength=c.get('ml',4000))
        t=c.get('t','text')
        if c.get('hide'): continue
        if t=='number': it.update(ctype='NUMBER',csize=15,ml=22)
        elif t=='date': it.update(display='NATIVE_DATE_PICKER',ctype='DATE')
        elif t=='textarea': it.update(display='NATIVE_TEXTAREA',ctype=c.get('ctype','VARCHAR2'),csize=50,ml=c.get('ml',4000))
        elif t=='select':
            it.update(display='NATIVE_SELECT_LIST',lov=c['lov'],ctype=c.get('ctype','NUMBER'),csize=30)
        elif t=='checkbox': it.update(display='NATIVE_SELECT_LIST',lov="select 'Y','Yes' from dual union all select 'N','No' from dual",ctype='VARCHAR2',csize=10)
        elif t=='password': it.update(display='NATIVE_PASSWORD',ctype='VARCHAR2',ml=100)
        if c.get('ph'): it['ph']=c['ph']
        fp.items.append(it)
        names.append(c['c'])
        setparts.append(f"{c['c']} = :P_{c['c'].upper()}")
        valparts.append(f":P_{c['c'].upper()}")
    # load process
    nonpk=[c for c in cols if c['c']!=pk and not c.get('hide')]
    loads=''.join(f" :P_{c['c'].upper()} := v_rec.{c['c']};" for c in nonpk)
    fp.procs.append(proc('Load Row',f"""declare
  v_rec {table}%rowtype;
begin
  if :P_ID is not null then
    select * into v_rec from {table} where {pk} = :P_ID{form_where};
    {loads}
  end if;
exception when no_data_found then null; end;""",seq=5,point='BEFORE_HEADER'))
    ins_cols=', '.join(names); ins_vals=', '.join(valparts)
    upd_sets=', '.join(f"{c['c']} = :P_{c['c'].upper()}" for c in names if c['c']!=pk)
    fp.procs.append(proc('Save',f"""begin
  if :P_ID is null then
    insert into {table} ({ins_cols}) values ({ins_vals});
  else
    update {table} set {upd_sets} where {pk} = :P_ID{form_where};
  end if;
  apex_util.redirect_url('f?p=&APP_ID.:{pid}:&SESSION.');
exception when others then
  apex_error.add_error(:P_ID, sqlerrm); raise;
end;""",seq=20))
    if not read_only:
        fp.procs.append(proc('Delete',f"""begin
  delete from {table} where {pk} = :P_ID{form_where};
  apex_util.redirect_url('f?p=&APP_ID.:{pid}:&SESSION.');
exception when others then
  if sqlcode = -2292 or instr(sqlerrm,'ORA-02292')>0 then
    apex_error.add_error(:P_ID,'Record is referenced by other data and cannot be deleted.');
  else raise; end if;
end;""",seq=30,when='ITEM_NOT_NULL',when_id=None))
        fp.procs[-1]['when']='ITEM_NOT_NULL'
    fp.buttons=[btn('SAVE',rg['id'],seq=10,action='SUBMIT',alt='Save'),
                btn('CANCEL',rg['id'],seq=20,action='REDIRECT',redirect=f"f?p=&APP_ID.:{pid}:&SESSION.",alt='Cancel')]
    if not read_only:
        fp.buttons.append(btn('DELETE',rg['id'],seq=30,action='SUBMIT',alt='Delete',
                              tmpl=BT_ICON,pos='NEXT',cond='P_ID',cond_type='ITEM_IS_NOT_NULL'))
        # make DELETE process fire only on DELETE button
        fp.procs[-1]['when_btn']=None
    return lp,fp

# fix: process 'when' handling - we set when condition; for button-specific use when_btn id
# (handled in emit via pr['when_btn'])

# ============================================================
# PAGE 1 LOGIN (public)
# ============================================================
login=Page(1,'Login','A Pharma ERP','LOGIN',public=True)
rl=region('Login Card','',REG_CARDS,seq=10,stype='NATIVE_STATIC',source=' ')
login.regions=[rl]
login.items=[
 item('P_USERNAME',rl['id'],'Username',seq=10,required=True,csize=30,ml=100,ftmpl=FT_REQ),
 item('P_PASSWORD',rl['id'],'Password',seq=20,required=True,display='NATIVE_PASSWORD',ml=100,ftmpl=FT_REQ),
 item('P_LOGIN_ERROR',rl['id'],seq=30,display='NATIVE_DISPLAY_ONLY',ftmpl=FT_OPT),
]
login.procs=[
 proc('Authenticate',"""declare
  l_uid number;
begin
  l_uid := apharma.pkg_security.authenticate(:P_USERNAME,:P_PASSWORD);
  if l_uid is null then
    :P_LOGIN_ERROR := apharma.pkg_security.last_error;
    return;
  end if;
  apex_util.set_session_state('APHARMA_UID', l_uid);
  apex_util.set_session_state('APHARMA_USER', :P_USERNAME);
  apex_util.redirect_url('f?p=&APP_ID.:2:&SESSION.');
exception when others then
  :P_LOGIN_ERROR := sqlerrm;
end;""",seq=10)]
login.buttons=[btn('LOGIN',rl['id'],seq=10,action='SUBMIT',alt='Sign In')]
emit([login],'g01_login.sql')
print('login done')
