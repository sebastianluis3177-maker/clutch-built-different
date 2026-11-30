create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create or replace function public.handle_first_user_admin()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created_admin after insert on auth.users
for each row execute function public.handle_first_user_admin();

create table public.site_content (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
grant select on public.site_content to anon, authenticated;
grant insert, update on public.site_content to authenticated;
grant all on public.site_content to service_role;
alter table public.site_content enable row level security;
create policy "Anyone can read site content" on public.site_content for select to anon, authenticated using (true);
create policy "Admins insert site content" on public.site_content for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update site content" on public.site_content for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));

create table public.designs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  name text not null default 'Untitled',
  garment text not null default 'shorts',
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index designs_user_id_idx on public.designs (user_id, updated_at desc);
grant select, insert, update, delete on public.designs to authenticated;
grant all on public.designs to service_role;
alter table public.designs enable row level security;
create policy "Admins read designs" on public.designs for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert designs" on public.designs for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')) and user_id = (select auth.uid()));
create policy "Admins update designs" on public.designs for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete designs" on public.designs for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));