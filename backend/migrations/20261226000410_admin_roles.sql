-- Dashboard access only. Mobile identities have no staff membership.
create table sozo_private.admin_roles (
  role_key text primary key check (role_key ~ '^[a-z][a-z0-9_]*$'),
  label text not null check (btrim(label) <> '')
);
create table sozo_private.admin_permissions (
  permission_key text primary key check (permission_key ~ '^[a-z][a-z0-9_.]*$'),
  label text not null check (btrim(label) <> '')
);
create table sozo_private.admin_user_roles (
  user_id uuid references sozo_private.admin_users(user_id) on delete cascade,
  role_key text references sozo_private.admin_roles(role_key),
  primary key (user_id, role_key)
);
create table sozo_private.admin_role_permissions (
  role_key text references sozo_private.admin_roles(role_key),
  permission_key text references sozo_private.admin_permissions(permission_key),
  primary key (role_key, permission_key)
);
alter table sozo_private.admin_roles enable row level security;
alter table sozo_private.admin_permissions enable row level security;
alter table sozo_private.admin_user_roles enable row level security;
alter table sozo_private.admin_role_permissions enable row level security;
revoke all on sozo_private.admin_roles, sozo_private.admin_permissions,
 sozo_private.admin_user_roles, sozo_private.admin_role_permissions from public, anon, authenticated;

insert into sozo_private.admin_roles values ('admin','Administrator');
insert into sozo_private.admin_permissions values
 ('dashboard.view','Open dashboard'),('roles.manage','Manage roles and permissions');
insert into sozo_private.admin_role_permissions values
 ('admin','dashboard.view'),('admin','roles.manage');
insert into sozo_private.admin_user_roles
 select user_id, 'admin' from sozo_private.admin_users where revoked_at is null;

create function public.has_admin_permission(requested_permission text)
returns boolean language sql stable security definer set search_path='' as $$
 select public.is_sozo_admin() and exists (
   select 1 from sozo_private.admin_user_roles ur
   join sozo_private.admin_role_permissions rp using (role_key)
   where ur.user_id::text = auth.jwt()->>'sub'
     and rp.permission_key = requested_permission
 );
$$;
revoke all on function public.has_admin_permission(text) from public,anon,authenticated;
grant execute on function public.has_admin_permission(text) to authenticated;
