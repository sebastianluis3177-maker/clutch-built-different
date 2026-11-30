create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'New product',
  description text not null default '',
  price_cents integer not null default 0,
  shipping_cents integer not null default 0,
  images jsonb not null default '[]'::jsonb,
  sizes jsonb not null default '[]'::jsonb,
  features jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);
create index products_sort_idx on public.products (sort);
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "Read products" on public.products for select to anon, authenticated using (active or (select public.is_team((select auth.uid()))));
create policy "Team insert products" on public.products for insert to authenticated with check ((select public.is_team((select auth.uid()))));
create policy "Team update products" on public.products for update to authenticated using ((select public.is_team((select auth.uid())))) with check ((select public.is_team((select auth.uid()))));
create policy "Team delete products" on public.products for delete to authenticated using ((select public.is_team((select auth.uid()))));

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number serial,
  product_id uuid,
  product_name text not null,
  size text not null,
  quantity integer not null default 1,
  customer_name text not null,
  instagram text not null default '',
  email text not null default '',
  delivery text not null default 'ship',
  address text not null default '',
  pay_method text not null default 'Greenlight',
  note text not null default '',
  total_cents integer not null default 0,
  status text not null default 'pending',
  staff_notes text not null default '',
  tracking text not null default '',
  created_at timestamptz not null default now()
);
create index orders_created_idx on public.orders (created_at desc);
create index orders_product_idx on public.orders (product_id);
grant select, update, delete on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "Team read orders" on public.orders for select to authenticated using ((select public.is_team((select auth.uid()))));
create policy "Team update orders" on public.orders for update to authenticated using ((select public.is_team((select auth.uid())))) with check ((select public.is_team((select auth.uid()))));
create policy "Team delete orders" on public.orders for delete to authenticated using ((select public.is_team((select auth.uid()))));

create or replace function public.place_order(
  _product_id uuid, _size text, _name text, _instagram text, _email text,
  _delivery text, _address text, _pay_method text, _note text
) returns table (order_number integer, total_cents integer)
language plpgsql security definer set search_path = public
as $$
declare p public.products; new_sizes jsonb; found boolean := false; s jsonb; tot integer; num integer;
begin
  if coalesce(trim(_name), '') = '' then raise exception 'Name is required'; end if;
  if coalesce(trim(_instagram), '') = '' and coalesce(trim(_email), '') = '' then raise exception 'Add your Instagram or email so we can reach you'; end if;
  if _delivery not in ('ship', 'pickup') then raise exception 'Invalid delivery'; end if;
  if _delivery = 'ship' and coalesce(trim(_address), '') = '' then raise exception 'Shipping address is required'; end if;
  if length(coalesce(_note,'')) > 1000 or length(coalesce(_address,'')) > 500 then raise exception 'Too long'; end if;
  select * into p from public.products where id = _product_id and active for update;
  if not found then raise exception 'Product not available'; end if;
  new_sizes := '[]'::jsonb;
  for s in select * from jsonb_array_elements(p.sizes) loop
    if s->>'size' = _size then
      if coalesce((s->>'stock')::int, 0) <= 0 then raise exception 'That size is sold out'; end if;
      s := jsonb_set(s, '{stock}', to_jsonb((s->>'stock')::int - 1));
      found := true;
    end if;
    new_sizes := new_sizes || jsonb_build_array(s);
  end loop;
  if not found then raise exception 'Pick a size'; end if;
  update public.products set sizes = new_sizes where id = p.id;
  tot := p.price_cents + case when _delivery = 'ship' then p.shipping_cents else 0 end;
  insert into public.orders (product_id, product_name, size, customer_name, instagram, email, delivery, address, pay_method, note, total_cents)
    values (p.id, p.name, _size, trim(_name), trim(coalesce(_instagram,'')), trim(coalesce(_email,'')), _delivery, coalesce(_address,''), coalesce(_pay_method,'Greenlight'), coalesce(_note,''), tot)
    returning orders.order_number into num;
  return query select num, tot;
end $$;
revoke execute on function public.place_order(uuid,text,text,text,text,text,text,text,text) from public;
grant execute on function public.place_order(uuid,text,text,text,text,text,text,text,text) to anon, authenticated;

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null default '',
  instagram text not null default '',
  body text not null,
  status text not null default 'new',
  reply text not null default '',
  replied_at timestamptz,
  created_at timestamptz not null default now()
);
create index messages_created_idx on public.messages (created_at desc);
grant insert on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;
grant all on public.messages to service_role;
alter table public.messages enable row level security;
create policy "Anyone can send a message" on public.messages for insert to anon, authenticated
  with check (status = 'new' and reply = '' and replied_at is null and length(body) between 1 and 2000 and length(name) between 1 and 100);
create policy "Team read messages" on public.messages for select to authenticated using ((select public.is_team((select auth.uid()))));
create policy "Team update messages" on public.messages for update to authenticated using ((select public.is_team((select auth.uid())))) with check ((select public.is_team((select auth.uid()))));
create policy "Team delete messages" on public.messages for delete to authenticated using ((select public.is_team((select auth.uid()))));

insert into public.products (name, description, price_cents, shipping_cents, images, sizes, features, sort) values (
  'UES Mesh Shorts',
  'Mesh basketball shorts with the Upper East Side map printed all over. Darker cream / deeper tan colorway.',
  2500, 1000,
  '[{"url":"/products/front.jpg","alt":"Front — real shorts"},{"url":"/products/back.jpg","alt":"Back — real shorts"},{"url":"/products/pocket.jpg","alt":"Pocket detail"}]',
  '[{"size":"S","stock":10,"note":"29″ waist"},{"size":"M","stock":10,"note":"31″ waist"},{"size":"L","stock":5,"note":"33″ waist"},{"size":"XL","stock":5,"note":"35″ waist"}]',
  '["Upper East Side map print","Embroidered detail","No metal-tip drawstrings","5.5\" inseam (measured flat)"]',
  0
);