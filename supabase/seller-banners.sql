-- Run once in the Supabase SQL Editor.
-- Seller dashboard > Pages > Banners: a seller adds banner pictures to their brand page.
-- Each banner can open one of the seller's own categories or one of the seller's own products.
create table if not exists public.seller_banners (
  id bigint generated always as identity primary key,
  seller_id uuid not null references public.sellers(user_id) on delete cascade,
  image text not null,
  link_type text not null default 'none' check (link_type in ('none','category','product')),
  link_value text not null default '',
  sort int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.seller_banners enable row level security;
drop policy if exists "sellerbn public read" on public.seller_banners;
drop policy if exists "sellerbn own write" on public.seller_banners;
drop policy if exists "sellerbn admin all" on public.seller_banners;
create policy "sellerbn public read" on public.seller_banners for select to anon, authenticated using (true);
create policy "sellerbn own write" on public.seller_banners for all to authenticated using (seller_id = auth.uid() and public.is_seller()) with check (seller_id = auth.uid() and public.is_seller());
create policy "sellerbn admin all" on public.seller_banners for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- max 10 banners per seller, and the link must be the seller's own category / product
create or replace function public.seller_banners_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' and (select count(*) from public.seller_banners where seller_id = new.seller_id) >= 10 then raise exception 'Maximum 10 banners'; end if;
  if new.link_type = 'product' and not exists (select 1 from public.products p where p.id::text = new.link_value and p.seller_id = new.seller_id) then raise exception 'You can only link your own products'; end if;
  if new.link_type = 'category' and not exists (select 1 from public.seller_categories c where c.name = new.link_value and c.seller_id = new.seller_id) then raise exception 'You can only link your own categories'; end if;
  if new.link_type = 'none' then new.link_value := ''; end if;
  return new;
end $$;
drop trigger if exists seller_banners_guard on public.seller_banners;
create trigger seller_banners_guard before insert or update on public.seller_banners for each row execute function public.seller_banners_guard();
