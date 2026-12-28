set define off feedback on verify off
create or replace function util_current_username return varchar2 is
  l_val varchar2(100); l_uname varchar2(100);
begin
  l_val := apex_util.get_session_state('APHARMA_UID');
  select username into l_uname from sec_user where user_id = to_number(l_val);
  return nvl(l_uname, user);
exception when others then return user; end;
/
create or replace function util_current_user_id return number is
  l_val varchar2(100);
begin
  l_val := apex_util.get_session_state('APHARMA_UID');
  return to_number(l_val);
exception when others then return null; end;
/
show errors
