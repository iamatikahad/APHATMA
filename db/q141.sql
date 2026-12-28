set pages 0 lines 300 feedback off heading off long 3000
select link_target, link_text, name from apex_230200.wwv_flow_region_columns where link_target is not null and rownum<8;
