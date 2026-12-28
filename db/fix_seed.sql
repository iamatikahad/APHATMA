set define off verify off feedback on
-- remove duplicate company row (keep first)
delete from ORG_COMPANY where company_id <> (select min(company_id) from ORG_COMPANY);
-- remove duplicate opening journals (keep earliest JE with ref OPEN-CASH)
delete from FIN_JOURNAL_D where je_id in (select je_id from FIN_JOURNAL_H where ref_no='OPEN-CASH' and je_id <> (select min(je_id) from FIN_JOURNAL_H where ref_no='OPEN-CASH'));
delete from FIN_JOURNAL_H where ref_no='OPEN-CASH' and je_id <> (select min(je_id) from FIN_JOURNAL_H where ref_no='OPEN-CASH');
delete from ORG_DOC_SEQUENCE;
commit;
