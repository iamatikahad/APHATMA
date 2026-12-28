set define off verify off feedback on
--------------------------------------------------------------------------------
-- PKG_SECURITY : authentication & authorization helpers
--------------------------------------------------------------------------------
create or replace package PKG_SECURITY is
    -- returns user_id or raises
    function authenticate(p_username in varchar2, p_password in varchar2) return number;
    function user_role(p_user_id in number) return varchar2;
    function has_permission(p_user_id in number, p_perm_code in varchar2) return varchar2;
end PKG_SECURITY;
/
create or replace package body PKG_SECURITY is

    function authenticate(p_username in varchar2, p_password in varchar2) return number is
        l_user SEC_USER%rowtype;
    begin
        select * into l_user from SEC_USER
         where upper(username) = upper(p_username) and is_active='Y';
        if PKG_UTIL.verify_password(p_password, l_user.password_hash) = 'Y' then
            update SEC_USER set last_login=systimestamp where user_id=l_user.user_id;
            PKG_UTIL.audit('LOGIN','SECURITY','SEC_USER',l_user.user_id,l_user.username);
            return l_user.user_id;
        else
            PKG_UTIL.audit('LOGIN_FAIL','SECURITY','SEC_USER',null,p_username);
            raise_application_error(-20500,'Invalid username or password');
        end if;
    exception when no_data_found then
        PKG_UTIL.audit('LOGIN_FAIL','SECURITY','SEC_USER',null,p_username);
        raise_application_error(-20500,'Invalid username or password');
    end authenticate;

    function user_role(p_user_id in number) return varchar2 is
        r varchar2(50);
    begin
        select ro.role_name into r
          from SEC_USER u join SEC_ROLE ro on ro.role_id=u.role_id
         where u.user_id=p_user_id;
        return r;
    exception when no_data_found then return null;
    end user_role;

    function has_permission(p_user_id in number, p_perm_code in varchar2) return varchar2 is
        l_n number;
    begin
        select count(*) into l_n
          from SEC_USER u
          join SEC_ROLE_PERMISSION rp on rp.role_id = u.role_id
          join SEC_PERMISSION pm on pm.perm_id = rp.perm_id
         where u.user_id = p_user_id and pm.perm_code = p_perm_code;
        return case when l_n>0 then 'Y' else 'N' end;
    exception when others then return 'N';
    end has_permission;

end PKG_SECURITY;
/
