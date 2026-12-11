-- Run once in the Supabase SQL Editor.
-- Seller dashboard > Pages > Add category: a seller makes their own categories for their brand page
-- (not linked to the store's main categories) and picks which of their own products go in each one.
create table if not exists public.seller_categories (
  id bigint generated always as identity primary key,
  seller_id uuid not null references public.sellers(user_id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 40),
  product_ids bigint[] not null default '{}',
  sort int not null default 0,
  created_at timestamptz not null default now(),
  unique (seller_id, name)
);
alter table public.seller_categories enable row level security;
drop policy if exists "sellercat public read" on public.seller_categories;
drop policy if exists "sellercat own write" on public.seller_categories;
drop policy if exists "sellercat admin all" on public.seller_categories;
create policy "sellercat public read" on public.seller_categories for select to anon, authenticated using (true);
create policy "sellercat own write" on public.seller_categories for all to authenticated using (seller_id = auth.uid() and public.is_seller()) with check (seller_id = auth.uid() and public.is_seller());
create policy "sellercat admin all" on public.seller_categories for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- a seller can only put their own products in a category
create or replace function public.seller_categories_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if cardinality(new.product_ids) > 500 then raise exception 'Too many products in one category'; end if;
  if exists (select 1 from unnest(new.product_ids) pid where not exists (select 1 from public.products p where p.id = pid and p.seller_id = new.seller_id)) then
    raise exception 'You can only add your own products';
  end if;
  return new;
end $$;
drop trigger if exists seller_categories_guard on public.seller_categories;
create trigger seller_categories_guard before insert or update on public.seller_categories for each row execute function public.seller_categories_guard();
