# -*- coding: utf-8 -*-
"""A Pharma ERP - APEX page generator (verified against WWV_FLOW_IMP_PAGE 23.2 signatures)."""

# ---- template ids (stored values for flow_id=100, pass as literals) ----
PAGE_STD   = 9070909157481059304
REG_STD    = 9070912133526059312
REG_IR     = 7099079838218790610
REG_SQLREP = 7099079838218790610  # interactive report template also used for classic? use IR for reports
REG_BLANK  = 9499993862448380551
REG_COLLAPSE=7662888092628347716
REG_CARDS  = 7071277712695139743
REG_BUTTONS= 7124982336649579661
REG_TITLE  = 7530016523834132090
REG_CONTENT= 7320668864738842174
REG_TABS   = 8221725015618492759
REG_ALERT  = 7039236646100190748
REG_ITEM   = 6568547778806319863
REG_LOGIN  = 7672711194551076376
REG_SEARCH = 6554292095258992441

FT_HIDDEN='7039339104148359505'; FT_OPT='7317154212072806530'; FT_OPT_ABOVE='8030114864004968404'
FT_REQ='7525313812251712801'; FT_REQ_ABOVE='8030115129444970113'; FT_REQ_FLOAT='6607675344320152883'; FT_OPT_FLOAT='6607675164727151865'
BT_TEXT=9070916158035059322; BT_ICON=7347660919680321258; BT_TXTICON=7081382742158699622
LT_SIDE_NAV=7466292414354694776; LT_TOP_TABS=6453011561172885578; LT_LINKS=9070914341144059318

import os
_NIDF=os.path.join(os.path.dirname(os.path.abspath(__file__)),'nid_state.txt')
def nid():
    try: n=int(open(_NIDF).read().strip())
    except Exception: n=910000
    n+=1
    open(_NIDF,'w').write(str(n))
    return n

def q(s):
    if s is None: return "null"
    return "'"+str(s).replace("'","''")+"'"

def arr(items):
    return "wwv_flow_string.join(wwv_flow_t_varchar2("+",".join(q(i) for i in items)+"))"

def lines(text):
    parts=[q(i) for i in str(text).split("\n")]
    return "wwv_flow_string.join(wwv_flow_t_varchar2(\n"+",\n".join(parts)+"))"

class Page:
    def __init__(s,pid,name,title,alias=None,public=False):
        s.pid=pid; s.name=name; s.title=title
        s.alias=alias or name.upper().replace(' ','-')
        s.public=public
        s.regions=[];s.items=[];s.procs=[];s.buttons=[];s.branches=[]
        s.validations=[];s.computations=[];s.das=[];s.groups=[]

def _emit_common(s,p):
    s.append("begin")
    s.append("wwv_flow_imp_page.create_page(")
    s.append(f" p_id=>{p.pid}")
    s.append(f",p_name=>{q(p.name)}")
    s.append(f",p_alias=>{q(p.alias)}")
    s.append(f",p_step_title=>{q(p.title)}")
    s.append(f",p_step_template=>{PAGE_STD}")
    s.append(",p_page_template_options=>'#DEFAULT#'")
    s.append(",p_nav_list_template_options=>'#DEFAULT#'")
    s.append(",p_reload_on_submit=>'A'")
    s.append(",p_warn_on_unsaved_changes=>'N'")
    s.append(",p_autocomplete_on_off=>'ON'")
    if p.public:
        s.append(",p_page_is_public_y_n=>'Y'")
        s.append(",p_protection_level=>'N'")
    else:
        s.append(",p_protection_level=>'C'")
    s.append(");")
    for g in p.groups:
        s.append("wwv_flow_imp_page.create_page_group(")
        s.append(f" p_id=>{g['id']}")
        s.append(f",p_flow_step_id=>{p.pid}")
        s.append(f",p_group_name=>{q(g['name'])}")
        s.append(f",p_group_sequence=>{g.get('seq',10)}")
        if g.get('parent'): s.append(f",p_parent_group_id=>{g['parent']}")
        s.append(");")
    for r in p.regions:
        s.append("wwv_flow_imp_page.create_page_plug(")
        s.append(f" p_id=>{r['id']}")
        s.append(f",p_plug_name=>{q(r.get('pname',r['name']))}")
        if r.get('rname'): s.append(f",p_region_name=>{q(r['rname'])}")
        if r.get('parent'): s.append(f",p_parent_plug_id=>{r['parent']}")
        s.append(f",p_plug_display_sequence=>{r.get('seq',10)}")
        s.append(f",p_plug_display_point=>{q(r.get('point','BODY'))}")
        s.append(f",p_plug_template=>{r['tmpl']}")
        s.append(",p_region_template_options=>'#DEFAULT#'")
        s.append(",p_component_template_options=>'#DEFAULT#'")
        if r.get('rcss'): s.append(f",p_region_css_classes=>{q(r['rcss'])}")
        st=r.get('stype','NATIVE_SQL_REPORT')
        s.append(f",p_plug_source_type=>{q(st)}")
        if st=='NATIVE_PLSQL':
            s.append(f",p_plug_source=>{lines(r['source'])}")
            s.append(",p_function_body_language=>'PLSQL'")
        else:
            s.append(f",p_plug_source=>{q(r['source'])}")
        s.append(",p_translate_title=>'N'")
        if r.get('ptitle') is False: s.append(",p_translate_title=>'N'")
        if r.get('query_table'): s.append(f",p_query_table=>{q(r['query_table'])}")
        if r.get('query_cols'): s.append(f",p_query_columns=>{q(r['query_cols'])}")
        if r.get('query_where'): s.append(f",p_query_where=>{q(r['query_where'])}")
        if r.get('plugin_init'): s.append(f",p_plugin_init_javascript_code=>{lines(r['plugin_init'])}")
        s.append(");")
    for it in p.items:
        s.append("wwv_flow_imp_page.create_page_item(")
        s.append(f" p_id=>{it['id']}")
        s.append(f",p_name=>{q(it['name'])}")
        s.append(f",p_item_sequence=>{it.get('seq',10)}")
        if it.get('plug'): s.append(f",p_item_plug_id=>{it['plug']}")
        if it.get('grp'): s.append(f",p_item_group_id=>{it['grp']}")
        s.append(f",p_prompt=>{q(it.get('prompt',it['name']))}")
        if it.get('ph'): s.append(f",p_placeholder=>{q(it['ph'])}")
        if it.get('required'): s.append(",p_is_required=>true")
        if it.get('readonly'): s.append(",p_read_only_when_type=>'ITEM_NOT_NULL'",)
        if it.get('source'):
            s.append(f",p_source=>{q(it['source'])}")
            s.append(f",p_source_type=>{q(it.get('stype','ALWAYS_NULL'))}")
        disp=it.get('display','NATIVE_TEXT_FIELD')
        s.append(f",p_display_as=>{q(disp)}")
        if it.get('lov'):
            s.append(f",p_lov=>{q(it['lov'])}")
        if it.get('csize'): s.append(f",p_cSize=>{it['csize']}")
        if it.get('maxlength'): s.append(f",p_cMaxlength=>{it['maxlength']}")
        if it.get('ctype'): s.append(f",p_data_type=>{q(it['ctype'])}")
        if it.get('item_css'): s.append(f",p_item_css_classes=>{q(it['item_css'])}")
        if it.get('cols'): s.append(f",p_colspan=>{it['cols']}")
        s.append(f",p_field_template=>{q(it.get('ftmpl',FT_OPT))}")
        s.append(",p_item_template_options=>'#DEFAULT#'")
        s.append(");")
    for c in p.computations:
        s.append("wwv_flow_imp_page.create_page_computation(")
        s.append(f" p_id=>{c['id']}")
        s.append(f",p_computation_sequence=>{c.get('seq',10)}")
        s.append(f",p_computation_item=>{q(c['item'])}")
        s.append(f",p_computation_type=>{q(c.get('ctype','EXPRESSION'))}")
        s.append(f",p_computation_language=>{q(c.get('clang','PLSQL'))}")
        s.append(f",p_computation=>{q(c['expr'])}")
        s.append(");")
    for pr in p.procs:
        s.append("wwv_flow_imp_page.create_page_process(")
        s.append(f" p_id=>{pr['id']}")
        s.append(f",p_process_sequence=>{pr.get('seq',10)}")
        s.append(f",p_process_point=>{q(pr.get('point','AFTER_SUBMIT'))}")
        s.append(f",p_process_type=>{q(pr.get('ptype','NATIVE_PLSQL'))}")
        if pr.get('pname'): s.append(f",p_process_name=>{q(pr['pname'])}")
        if pr.get('ptype','NATIVE_PLSQL')=='NATIVE_PLSQL':
            s.append(f",p_process_sql_clob=>{lines(pr['sql'])}")
            s.append(",p_process_clob_language=>'PLSQL'")
        elif pr.get('ptype')=='NATIVE_URL':
            s.append(f",p_process_sql=>{q(pr['sql'])}")
        if pr.get('when_btn'): s.append(f",p_process_when_button_id=>{pr['when_btn']}")
        if pr.get('when'): s.append(f",p_process_when=>{q(pr['when'])}")
        s.append(");")
    for b in p.buttons:
        s.append("wwv_flow_imp_page.create_page_button(")
        s.append(f" p_id=>{b['id']}")
        s.append(f",p_button_sequence=>{b.get('seq',10)}")
        if b.get('plug'): s.append(f",p_button_plug_id=>{b['plug']}")
        s.append(f",p_button_name=>{q(b['name'])}")
        s.append(f",p_button_static_id=>{q(b.get('static',b['name']))}")
        s.append(f",p_button_action=>{q(b.get('action','SUBMIT'))}")
        s.append(f",p_button_template_id=>{b.get('tmpl',BT_TEXT)}")
        s.append(",p_button_template_options=>'#DEFAULT#'")
        s.append(",p_button_is_hot=>'Y'")
        s.append(f",p_button_image_alt=>{q(b.get('alt',b['name']))}")
        if b.get('pos'): s.append(f",p_button_position=>{q(b['pos'])}")
        if b.get('redirect'): s.append(f",p_button_redirect_url=>{q(b['redirect'])}")
        if b.get('cond'): s.append(f",p_button_condition=>{q(b['cond'])}",)
        if b.get('cond_type'): s.append(f",p_button_condition_type=>{q(b['cond_type'])}")
        s.append(");")
    for br in p.branches:
        s.append("wwv_flow_imp_page.create_page_branch(")
        s.append(f" p_id=>{br['id']}")
        s.append(f",p_branch_name=>{q(br['name'])}")
        s.append(f",p_branch_action=>{q(br['action'])}")
        s.append(f",p_branch_point=>{q(br.get('point','AFTER_PROCESSING'))}")
        s.append(f",p_branch_type=>{q(br.get('btype','REDIRECT_URL'))}")
        s.append(f",p_branch_sequence=>{br.get('seq',10)}")
        if br.get('btn'): s.append(f",p_branch_when_button_id=>{br['btn']}")
        s.append(");")
    for v in p.validations:
        s.append("wwv_flow_imp_page.create_page_validation(")
        s.append(f" p_id=>{v['id']}")
        s.append(f",p_validation_name=>{q(v['name'])}")
        s.append(f",p_validation_sequence=>{v.get('seq',10)}")
        s.append(f",p_validation=>{q(v['sql'])}")
        if v.get('msg'): s.append(f",p_error_message=>{q(v['msg'])}")
        if v.get('assoc'): s.append(f",p_associated_item=>{q(v['assoc'])}")
        s.append(");")
    s.append("end;")
    s.append("/")
    return "\n".join(s)

HEADER="""set serveroutput on size 100000 define off feedback off verify off sqlprefix off pages 0 lines 400
begin
  apex_230200.wwv_flow.g_flow_id := 100;
  apex_230200.wwv_flow_security.g_security_group_id := 1600983178250910;
  apex_230200.wwv_flow_imp.set_version('2023.10.31','23.2.0');
end;
/
"""

def emit(pages,fname):
    with open(fname,'w',encoding='utf-8',newline='\n') as f:
        f.write(HEADER)
        for p in pages:
            f.write(f"prompt PAGE {p.pid} {p.alias}\n")
            f.write(_emit_common(s:=[],p)+"\n")
        f.write("commit;\nexit\n")
    print("wrote",fname,len(pages),"pages")

# helpers to build common objects
def region(name,sql,tmpl=REG_SQLREP,seq=10,**kw):
    d=dict(id=nid(),name=name,source=sql,tmpl=tmpl,seq=seq,stype='NATIVE_SQL_REPORT');d.update(kw);return d

def plsql_region(name,code,seq=10,**kw):
    d=dict(id=nid(),name=name,source=code,tmpl=REG_STD,seq=seq,stype='NATIVE_PLSQL');d.update(kw);return d

def item(name,plug,prompt=None,seq=10,**kw):
    d=dict(id=nid(),name=name,plug=plug,seq=seq)
    if prompt:d['prompt']=prompt
    d.update(kw);return d

def proc(pname,sql,seq=10,point='AFTER_SUBMIT',**kw):
    d=dict(id=nid(),pname=pname,sql=sql,seq=seq,point=point);d.update(kw);return d

def btn(name,plug=None,seq=10,**kw):
    d=dict(id=nid(),name=name,plug=plug,seq=seq);d.update(kw);return d

def branch(name,action,seq=10,**kw):
    d=dict(id=nid(),name=name,action=action,seq=seq);d.update(kw);return d
