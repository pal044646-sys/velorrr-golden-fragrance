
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

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;

create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.assign_first_admin()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created_admin after insert on auth.users
for each row execute function public.assign_first_admin();

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$ begin new.updated_at = now(); return new; end $$;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  family text not null default '',
  short_description text not null default '',
  description text not null default '',
  occasion text not null default '',
  character text not null default '',
  top_notes text not null default '',
  heart_notes text not null default '',
  base_notes text not null default '',
  concentration text not null default '',
  performance text not null default '',
  ingredients text not null default '',
  usage text not null default '',
  safety text not null default '',
  image_url text not null default '',
  gallery text[] not null default '{}',
  active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "Public reads active products" on public.products for select to anon, authenticated using (active or public.has_role(auth.uid(), 'admin'));
create policy "Admins manage products" on public.products for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size_label text not null,
  price_paise int not null check (price_paise >= 0),
  stock int not null default 0 check (stock >= 0),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.product_variants to anon, authenticated;
grant insert, update, delete on public.product_variants to authenticated;
grant all on public.product_variants to service_role;
alter table public.product_variants enable row level security;
create policy "Public reads variants" on public.product_variants for select to anon, authenticated using (true);
create policy "Admins manage variants" on public.product_variants for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create table public.store_settings (
  id int primary key default 1 check (id = 1),
  business_name text not null default 'VELORRR',
  support_email text not null default '',
  phone text not null default '',
  address text not null default '',
  instagram_url text not null default '',
  facebook_url text not null default '',
  gstin text not null default '',
  shipping_fee_paise int not null default 0,
  free_shipping_over_paise int not null default 0,
  tax_percent numeric(5,2) not null default 0,
  updated_at timestamptz not null default now()
);
grant select on public.store_settings to anon, authenticated;
grant update on public.store_settings to authenticated;
grant all on public.store_settings to service_role;
alter table public.store_settings enable row level security;
create policy "Public reads settings" on public.store_settings for select to anon, authenticated using (true);
create policy "Admins update settings" on public.store_settings for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
insert into public.store_settings (id) values (1);

create sequence public.order_number_seq start 1001;
grant usage on sequence public.order_number_seq to service_role;
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('VLR-' || nextval('public.order_number_seq')::text),
  status text not null default 'pending' check (status in ('pending','paid','failed','cancelled')),
  fulfilment_status text not null default 'unfulfilled' check (fulfilment_status in ('unfulfilled','processing','shipped','delivered','cancelled')),
  full_name text not null,
  email text not null,
  phone text not null,
  address_line1 text not null,
  address_line2 text not null default '',
  city text not null,
  state text not null,
  pincode text not null,
  subtotal_paise int not null,
  shipping_paise int not null,
  tax_paise int not null,
  total_paise int not null,
  razorpay_order_id text unique,
  razorpay_payment_id text,
  failure_reason text not null default '',
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "Admins read orders" on public.orders for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins update orders" on public.orders for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  size_label text not null,
  unit_price_paise int not null,
  quantity int not null check (quantity > 0)
);
grant select on public.order_items to authenticated;
grant all on public.order_items to service_role;
alter table public.order_items enable row level security;
create policy "Admins read order items" on public.order_items for select to authenticated using (public.has_role(auth.uid(), 'admin'));

create or replace function public.mark_order_paid(_razorpay_order_id text, _payment_id text)
returns boolean language plpgsql security definer set search_path = public
as $$
declare _order_id uuid;
begin
  update public.orders set status = 'paid', razorpay_payment_id = _payment_id, paid_at = now(), failure_reason = ''
  where razorpay_order_id = _razorpay_order_id and status <> 'paid'
  returning id into _order_id;
  if _order_id is null then return false; end if;
  update public.product_variants v set stock = greatest(0, v.stock - oi.quantity)
  from public.order_items oi where oi.order_id = _order_id and oi.variant_id = v.id;
  return true;
end $$;
revoke execute on function public.mark_order_paid(text, text) from public, anon, authenticated;
grant execute on function public.mark_order_paid(text, text) to service_role;

with p as (
  insert into public.products (slug, name, family, short_description, description, occasion, character, top_notes, heart_notes, base_notes, image_url, sort_order) values
  ('royal-oud','Royal Oud','Woody','A rich, warm woody fragrance built around oud, amber and sandalwood.','Royal Oud is a rich woody fragrance concept with deep oud, glowing amber and creamy sandalwood. [Placeholder description: replace with final copy.]','Evenings and celebrations','Rich, deep, regal','Saffron, bergamot','Oud, rose','Amber, sandalwood','asset:royal-oud',1),
  ('velvet-rose','Velvet Rose','Floral','A soft floral of rose, peony and musk.','Velvet Rose is a soft floral fragrance concept of fresh rose, airy peony and skin-like musk. [Placeholder description: replace with final copy.]','Dates and everyday elegance','Soft, romantic, graceful','Pink pepper, lychee','Rose, peony','White musk','asset:velvet-rose',2),
  ('midnight-noir','Midnight Noir','Spicy','A warm, spicy blend of black pepper, vanilla and woods.','Midnight Noir is a warm, spicy fragrance concept with black pepper, smooth vanilla and dark woods. [Placeholder description: replace with final copy.]','Nights out','Bold, warm, magnetic','Black pepper','Spices, tonka','Vanilla, woods','asset:midnight-noir',3),
  ('golden-aura','Golden Aura','Citrus Amber','A bright citrus-amber with bergamot and orange blossom.','Golden Aura is a bright citrus-amber fragrance concept with sparkling bergamot, orange blossom and warm amber. [Placeholder description: replace with final copy.]','Daytime and special gatherings','Radiant, sunny, uplifting','Bergamot','Orange blossom','Amber','asset:golden-aura',4),
  ('ocean-veil','Ocean Veil','Aquatic','A fresh aquatic of citrus, marine notes and clean musk.','Ocean Veil is a fresh aquatic fragrance concept with citrus, cool marine notes and clean musk. [Placeholder description: replace with final copy.]','Daily wear and summer','Fresh, clean, breezy','Citrus','Marine notes','Clean musk','asset:ocean-veil',5)
  returning id
)
insert into public.product_variants (product_id, size_label, price_paise, stock, sort_order)
select p.id, s.size_label, s.price, 25, s.ord from p,
  (values ('50 ml', 249900, 1), ('100 ml', 399900, 2)) as s(size_label, price, ord);
