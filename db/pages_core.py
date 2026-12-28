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

def R(pid, name, tmpl=REG_STD, source='', stype='NATIVE_REPORT', seq=10, point='BODY', parent=None, css='', **kw):
    d = dict(id=nid(), name=name, tmpl=tmpl, source=source, stype=stype, seq=seq, point=point, parent=parent, css=css)
    d.update(kw); return d

def IT(pid, name, plug, prompt=None, seq=10, **kw):
    d = dict(id=nid(), name=name, plug=plug, seq=seq)
    if prompt: d['prompt']=prompt
    d.update(kw); return d

def P(pid, pname, seq=10, point='AFTER_SUBMIT', ptype='NATIVE_PLSQL', sql='', **kw):
    d = dict(id=nid(), seq=seq, point=point, ptype=ptype, pname=pname)
    if ptype=='NATIVE_PLSQL': d['sql']=sql
    else: d['sql']=sql
    d.update(kw); return d

def B(pid, name, seq=10, plug=None, **kw):
    d = dict(id=nid(), name=name, seq=seq, plug=plug); d.update(kw); return d

def BR(pid, name, action, seq=10, **kw):
    d = dict(id=nid(), name=name, action=action, seq=seq); d.update(kw); return d

def V(pid, name, sql, seq=10):
    return dict(id=nid(), name=name, sql=sql, seq=seq)

def C(pid, item, expr, seq=10, ctype='EXPRESSION', clang='PLSQL'):
    return dict(id=nid(), item=item, expr=expr, seq=seq, ctype=ctype, clang=clang)

def DA(pid, name, trig, trig_type='ITEM', actions=None, seq=10, **kw):
    acts=[]
    for a in (actions or []):
        acts.append(dict(id=nid(), **a))
    d = dict(eid=nid(), name=name, trig=trig, trig_type=trig_type, seq=seq, actions=acts)
    d.update(kw); return d

# ============ PAGE 1 : LOGIN ============
login = Page(1,'Login','A Pharma ERP','LOGIN',template=9070990060000000000 if False else PAGE_STD)
# use LOGIN page template? we have LOGIN page template id 7099700000000000000? we have LOGIN region tmpl 7672700000000000000
# simpler: standard page with centered card
r_login = R(None,'Login Card',REG_CARDS,'',stype='NATIVE_STATIC',seq=10)
login.regions=[r_login]
login.items=[
 IT(None,'P101_USERNAME',r_login['id'],prompt='Username',seq=10,required=True,csize=30,maxlength=100,display='NATIVE_TEXT_FIELD',ftmpl=FLD_REQUIRED),
 IT(None,'P101_PASSWORD',r_login['id'],prompt='Password',seq=20,required=True,csize=30,maxlength=100,display='NATIVE_PASSWORD',ftmpl=FLD_REQUIRED),
]
login.procs=[
 P(None,'Authenticate','declare l_uid varchar2(100); l_msg varchar2(4000); begin l_uid:=apharma.pkg_security.authenticate(:P101_USERNAME,:P101_PASSWORD); if l_uid is null then :P101_ERROR:=apharma.pkg_security.last_error; return; end if; apex_util.set_session_state('APHARMA_USER',l_uid); apex_util.redirect_url('f?p=&APP_ID.:2:&SESSION.'); exception when others then :P101_ERROR:=sqlerrm; end;'),
]
login.regions.append(R(None,'Error',REG_CONTENT,'',stype='NATIVE_PLSQL',seq=5,source="begin if :P101_ERROR is not null then sys.htp.p('<div class=\"t-Alert\">'||:P101_ERROR||'</div>'); end if; end;"))
# hidden error item
login.items.append(IT(None,'P101_ERROR',r_login['id'],seq=30,display='NATIVE_HIDDEN',ftmpl=FLD_HIDDEN))
login.buttons=[B(None,'LOGIN','30',plug=r_login['id'],action='SUBMIT')]
emit([login],'gen_login.sql')
print('done login')
