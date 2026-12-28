set define off verify off feedback on
insert into ORG_DOC_SEQUENCE(doc_type,period,last_value) values ('JE',to_char(sysdate,'YYYY'),1);
commit;
select * from ORG_DOC_SEQUENCE;
