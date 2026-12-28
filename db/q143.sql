set pages 0 lines 200 feedback off heading off
select protection_level, page_is_public_y_n, count(*) from apex_230200.wwv_flow_steps group by protection_level, page_is_public_y_n order by 1,2;
