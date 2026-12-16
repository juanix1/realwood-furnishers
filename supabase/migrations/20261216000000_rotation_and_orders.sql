-- Realwood Furnishers: 360-degree product photo sequences and secure order foundation.
-- Apply in Supabase Dashboard -> SQL Editor after the initial migration.

alter table public.products
  add column if not exists rotation_images text[] not null default '{}';

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  receipt_code text unique,
  customer_name text not null check (char_length(customer_name) between 2 and 120),
  customer_phone text not null check (char_length(customer_phone) between 10 and 20),
  delivery_location text not null check (char_length(delivery_location) between 3 and 300),
  subtotal_kes numeric(12,2) not null check (subtotal_kes >= 0),
  delivery_fee_kes numeric(12,2) not null default 0 check (delivery_fee_kes >= 0),
  total_kes numeric(12,2) not null check (total_kes >= 0),
  order_status text not null default 'pending_payment'
    check (order_status in ('pending_payment','paid','processing','completed','cancelled')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending','paid','failed','cancelled','timeout')),
  mpesa_receipt_number text unique,
  sms_status text not null default 'not_sent'
    check (sms_status in ('not_sent','sent','failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price_kes numeric(12,2) not null check (unit_price_kes >= 0),
  quantity integer not null check (quantity between 1 and 50),
  line_total_kes numeric(12,2) not null check (line_total_kes >= 0)
);

create index if not exists orders_created_at_idx on public.orders(created_at desc);
create index if not exists order_items_order_id_idx on public.order_items(order_id);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Order creation, payment updates and receipt lookups must go through trusted
-- server-side Edge Functions using the service-role key. Never expose that key
-- in VITE_ variables or browser code.
drop policy if exists "orders admin manage" on public.orders;
create policy "orders admin manage" on public.orders
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "order items admin manage" on public.order_items;
create policy "order items admin manage" on public.order_items
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();
