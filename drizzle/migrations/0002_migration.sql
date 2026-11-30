create table public.team_invites (
  email text primary key,
  role app_role not null default 'staff',
  created_at timestamptz not null default now()
);
grant all on public.team_invites to service_role;
alter table public.team_invites enable row level security;

create or replace function public.is_team(_uid uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _uid and role in ('admin','staff')) $$;
revoke execute on function public.is_team(uuid) from public, anon;
grant execute on function public.is_team(uuid) to authenticated, service_role;

create or replace function public.handle_first_user_admin()
returns trigger language plpgsql security definer set search_path = public
as $$
declare inv public.app_role;
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  else
    select role into inv from public.team_invites where email = lower(new.email);
    if inv is not null then
      insert into public.user_roles (user_id, role) values (new.id, inv) on conflict do nothing;
    end if;
  end if;
  return new;
end $$;

create or replace function public.add_team_member(_email text, _role app_role)
returns void language plpgsql security definer set search_path = public
as $$
declare uid uuid;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Only owners can add team members'; end if;
  if _role not in ('admin','staff') then raise exception 'Invalid role'; end if;
  insert into public.team_invites (email, role) values (lower(trim(_email)), _role)
    on conflict (email) do update set role = excluded.role;
  select id into uid from auth.users where lower(email) = lower(trim(_email));
  if uid is not null then
    delete from public.user_roles where user_id = uid and role in ('admin','staff');
    insert into public.user_roles (user_id, role) values (uid, _role);
  end if;
end $$;

create or replace function public.remove_team_member(_email text)
returns void language plpgsql security definer set search_path = public
as $$
declare uid uuid;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Only owners can remove team members'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(_email));
  if uid = auth.uid() then raise exception 'You cannot remove yourself'; end if;
  delete from public.team_invites where email = lower(trim(_email));
  if uid is not null then delete from public.user_roles where user_id = uid and role in ('admin','staff'); end if;
end $$;

create or replace function public.list_team()
returns table (email text, role app_role, joined boolean)
language plpgsql stable security definer set search_path = public
as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Only owners can view the team'; end if;
  return query
    select u.email::text, r.role, true from public.user_roles r join auth.users u on u.id = r.user_id where r.role in ('admin','staff')
    union all
    select i.email, i.role, false from public.team_invites i where not exists (select 1 from auth.users u where lower(u.email) = i.email);
end $$;

revoke execute on function public.add_team_member(text, app_role), public.remove_team_member(text), public.list_team() from public, anon;
grant execute on function public.add_team_member(text, app_role), public.remove_team_member(text), public.list_team() to authenticated;

drop policy "Admins update site content" on public.site_content;
drop policy "Admins insert site content" on public.site_content;
create policy "Team insert site content" on public.site_content for insert to authenticated with check ((select public.is_team((select auth.uid()))));
create policy "Team update site content" on public.site_content for update to authenticated using ((select public.is_team((select auth.uid())))) with check ((select public.is_team((select auth.uid()))));

drop policy "Admins read designs" on public.designs;
drop policy "Admins insert designs" on public.designs;
drop policy "Admins update designs" on public.designs;
drop policy "Admins delete designs" on public.designs;
create policy "Team read designs" on public.designs for select to authenticated using ((select public.is_team((select auth.uid()))));
create policy "Team insert designs" on public.designs for insert to authenticated with check ((select public.is_team((select auth.uid()))) and user_id = (select auth.uid()));
create policy "Team update designs" on public.designs for update to authenticated using ((select public.is_team((select auth.uid())))) with check ((select public.is_team((select auth.uid()))));
create policy "Team delete designs" on public.designs for delete to authenticated using ((select public.is_team((select auth.uid()))));