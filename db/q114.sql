set pages 0 lines 300 feedback off heading off long 4000
select pl.id, pl.flow_id, pl.plug_name, pt.page_plug_template_name, pl.plug_source_type, substr(pl.plug_source,1,300) src
from apex_230200.wwv_flow_plugs pl join apex_230200.wwv_flow_page_plug_templates pt on pt.id=pl.plug_template_id
where pl.plug_source_type like '%REPORT%' and rownum<=8;
