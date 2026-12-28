drop user APHARMA cascade;
create user APHARMA identified by "CHANGE_ME_DB_PASSWORD"
default tablespace USERS
temporary tablespace TEMP
quota unlimited on USERS
account unlock;
grant create session, create table, create view, create materialized view,
      create procedure, create sequence, create trigger, create synonym,
      create type, create job, unlimited tablespace
to APHARMA;
