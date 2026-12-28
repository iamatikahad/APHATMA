# -*- coding: utf-8 -*-
import sys; sys.path.insert(0, r'C:\Users\Atik\Videos\APHATMA\db')
from apex_gen import *

# extra template ids
REG_COLLAPSE = 7662888092628347716
REG_BLANK    = 9499993862448380551
REG_TABS     = 8221725015618492759
REG_SEARCH   = 6554292095258992441
REG_ITEMS    = 6568547778806319863
BTN_TEXT     = 9070916158035059322
BTN_ICON     = 7347660919680321258
BTN_TXTICON  = 7081382742158699622

def R(name, tmpl=REG_STD, source='', stype='NATIVE_REPORT', seq=10, point='BODY', parent=None, css='', **kw):
    d = dict(id=nid(), name=name, tmpl=tmpl, source=source, stype=stype, seq=seq, point=point, parent=parent, css=css)
    d.update(kw); return d

def IT(name, plug, prompt=None, seq=10, **kw):
    d = dict(id=nid(), name=name, plug=plug, seq=seq)
    if prompt: d['prompt']=prompt
    d.update(kw); return d

def P(pname, seq=10, point='AFTER_SUBMIT', ptype='NATIVE_PLSQL', sql='', **kw):
    d = dict(id=nid(), seq=seq, point=point, ptype=ptype, pname=pname, sql=sql)
    d.update(kw); return d

def B(name, seq=10, plug=None, **kw):
    d = dict(id=nid(), name=name, seq=seq, plug=plug); d.update(kw); return d

def BR(name, action, seq=10, **kw):
    d = dict(id=nid(), name=name, action=action, seq=seq); d.update(kw); return d

def V(name, sql, seq=10): return dict(id=nid(), name=name, sql=sql, seq=seq)

def C(item, expr, seq=10): return dict(id=nid(), item=item, expr=expr, seq=seq)

def DA(name, trig, trig_type='ITEM', actions=None, seq=10, **kw):
    acts=[dict(id=nid(), **a) for a in (actions or [])]
    d=dict(eid=nid(), name=name, trig=trig, trig_type=trig_type, seq=seq, actions=acts); d.update(kw); return d

def col_list(cols):
    return ",\n".join("'"+c.replace("'","''")+"'," for c in cols)

def qlines(text):
    return "wwv_flow_string.join(wwv_flow_t_varchar2(" + ",".join("'"+l.replace("'","''")+"'" for l in text.split("\n")) + "))"

# ============ CRUD page pair generator ============
def crud_pages(pid, title, alias, table, cols, pk='ID', form_cols=None, search_cols=None, extra_where='', order_by=None, read_only=False):
    """cols: list of (col,label,type) type in text,number,date,select(lovsql),textarea,checkbox
       Returns (list_page, form_page)."""
    # ---- list page ----
    lp = Page(pid, title, title, alias+'-LIST')
    sel = ", ".join(c[0] for c in cols)
    src = f"select {sel} from {table} {extra_where}"
    if order_by: src += f" order by {order_by}"
    r_list = R('List', REG_IR, src, seq=10, point='BODY')
    lp.regions=[r_list]
    # filters region
    r_f = R('Filters', REG_BLANK, stype='NATIVE_STATIC', seq=5, point='BODY')
    lp.regions.insert(0, r_f)
    # search item
    if search_cols:
        lp.items.append(IT('P_SEARCH', r_f['id'], 'Search', seq=10, display='NATIVE_TEXT_FIELD', csize=40, item_css='t-Form-fieldContainer'))
    # new button -> form page
    lp.buttons=[B('NEW', seq=10, plug=r_list['id'], action='REDIRECT', img_alt='New')]
    # patch: redirect button uses branch instead; add branch
    lp.branches=[BR('Go New','f?p=&APP_ID.:'+str(pid+1)+':&SESSION.', seq=10, btn=None)]
    # actually branch needs button link; simpler: process redirect on button? Use branch with button
    # We'll handle via branch when_button later if needed.
    # ---- form page ----
    fp = Page(pid+1, title+' Form', title, alias+'-FORM')
    r_head = R('Details', REG_STD, stype='NATIVE_STATIC', seq=10, point='BODY')
    fp.regions=[r_head]
    # hidden PK
    fp.items.append(IT('P_ID', r_head['id'], seq=1, display='NATIVE_HIDDEN', ftmpl=FLD_HIDDEN))
    # load existing row on page view
    sets = ", ".join(f":P_{c[0].upper()} := v_rec.{c[0]};" for c in form_cols) if form_cols else ""
    loads = ", ".join(f"v_rec.{c[0]}" for c in (form_cols or cols))
    fp.procs.append(P('Load Row','10','BEFORE_HEADER','NATIVE_PLSQL', f"""declare
  v_rec {table}%rowtype;
begin
  if :P_ID is not null then
    select * into v_rec from {table} where {pk} = :P_ID;
    {''.join(f':P_{c[0].upper()} := v_rec.{c[0]};' for c in (form_cols or cols))}
  end if;
exception when no_data_found then null; end;"""))
    # items for each form col
    for i,(cname,clabel,ctype) in enumerate(form_cols or cols):
        it = IT('P_'+cname.upper(), r_head['id'], clabel, seq=10+i*10)
        if ctype=='number': it.update(csize=15, maxlength=20)
        elif ctype=='date': it.update(display='NATIVE_DATE_PICKER')
        elif ctype=='textarea': it.update(display='NATIVE_TEXTAREA', csize=60)
        elif ctype=='select': it.update(display='NATIVE_SELECT_LIST', lov=ctype if False else None)
        fp.items.append(it)
        if ctype=='select':
            fp.items[-1]['lov'] = ctype  # placeholder; real lov passed via kw
    # save process
    if not read_only:
        colnames = [c[0] for c in (form_cols or cols)]
        vals = ", ".join(f":P_{c.upper()}" for c in colnames)
        setsql = ", ".join(f"{c} = :P_{c.upper()}" for c in colnames if c!=pk)
        fp.procs.append(P('Save','20','AFTER_SUBMIT','NATIVE_PLSQL', f"""begin
  if :P_ID is null then
    insert into {table} ({', '.join(colnames)}) values ({vals});
    :P_ID := sql%rowcount;
  else
    update {table} set {setsql} where {pk} = :P_ID;
  end if;
  apex_util.redirect_url('f?p=&APP_ID.:'+str(pid)+':&SESSION.');
end;"""))
        fp.procs.append(P('Delete','30','AFTER_SUBMIT','NATIVE_PLSQL', f"""begin
  delete from {table} where {pk} = :P_ID;
  apex_util.redirect_url('f?p=&APP_ID.:'+str(pid)+':&SESSION.');
end;""", when='BUTTON', when_id=None))
    fp.buttons=[B('SAVE','10',plug=r_head['id'],action='SUBMIT'), B('CANCEL','20',plug=r_head['id'],action='REDIRECT')]
    return lp, fp

# We'll define entities after checking actual table/column names.
print("helpers ready")
