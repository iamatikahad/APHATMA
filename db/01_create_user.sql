set echo off feedback on define off verify off
create user APHARMA identified by "CHANGE_ME_DB_PASSWORD"
default tablespace USERS
temporary tablespace TEMP
quota unlimited on USERS
account unlock;
grant create session, create table, create view, create materialized view,
      create procedure, create function, create package, create package body,
      create sequence, create trigger, create synonym, create type, create job,
      unlimited tablespace
to APHARMA;
