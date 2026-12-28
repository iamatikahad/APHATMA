set define off feedback on verify off
insert into FIN_PAYMENT_METHOD(method_code,method_name,gl_sub_type,sort_order) values ('CASH','Cash','CASH',1);
insert into FIN_PAYMENT_METHOD(method_code,method_name,gl_sub_type,sort_order) values ('CARD','Card / POS','BANK',2);
insert into FIN_PAYMENT_METHOD(method_code,method_name,gl_sub_type,sort_order) values ('MOBILE','Mobile Banking','BANK',3);
insert into FIN_PAYMENT_METHOD(method_code,method_name,gl_sub_type,sort_order) values ('BANK','Bank Transfer','BANK',4);
insert into FIN_PAYMENT_METHOD(method_code,method_name,gl_sub_type,sort_order) values ('CHEQUE','Cheque','BANK',5);
insert into ORG_REASON(reason_type,reason_name) values ('RETURN','Customer changed mind');
insert into ORG_REASON(reason_type,reason_name) values ('RETURN','Damaged / expired product');
insert into ORG_REASON(reason_type,reason_name) values ('RETURN','Wrong item billed');
insert into ORG_REASON(reason_type,reason_name) values ('RETURN','Other');
insert into ORG_REASON(reason_type,reason_name) values ('ADJUST','Physical count correction');
insert into ORG_REASON(reason_type,reason_name) values ('ADJUST','Damaged stock');
insert into ORG_REASON(reason_type,reason_name) values ('ADJUST','Expired stock write-off');
insert into ORG_REASON(reason_type,reason_name) values ('ADJUST','Found stock');
insert into ORG_REASON(reason_type,reason_name) values ('EXPENSE','Recurring expense');
commit;
