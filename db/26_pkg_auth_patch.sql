set define off feedback on verify off
create or replace function pkg_security.apex_auth (p_username in varchar2, p_password in varchar2)
return boolean is
  l_uid number;
begin
  l_uid := pkg_security.authenticate(p_username, p_password);
  return l_uid is not null;
exception when others then
  return false;
end;
/
create or replace function pkg_security.session_uid return number is
  l_val varchar2(100);
begin
  l_val := apex_util.get_session_state('APHARMA_UID');
  return to_number(l_val);
exception when others then return null;
end;
/
create or replace function pkg_security.session_ok return boolean is
begin
  return pkg_security.session_uid is not null;
end;
/
create or replace function util_current_user_id return number is
begin
  return pkg_security.session_uid;
end;
/
create or replace function util_current_username return varchar2 is
  l_uname varchar2(100);
begin
  select username into l_uname from sec_user where user_id = pkg_security.session_uid;
  return nvl(l_uname, user);
exception when others then return user; end;
/
show errors
