-- Run once in the Supabase SQL Editor.
-- Seller dashboard > Pages: profile photo, cover photo and a short description for each seller.
-- (Brand name = business_name and seller name = owner_name already exist.)
alter table public.sellers add column if not exists profile_photo text;
alter table public.sellers add column if not exists cover_photo text;
alter table public.sellers add column if not exists about text not null default '' check (char_length(about) <= 500);

-- ON/OFF switch: when a seller turns their page ON it appears in the store's Pages section as a brand.
alter table public.sellers add column if not exists page_on boolean not null default false;
-- only the public brand details of active sellers with their page ON are readable by customers
create or replace function public.public_brands() returns table (user_id uuid, brand_name text, seller_name text, about text, profile_photo text, cover_photo text)
language sql stable security definer set search_path = public as $$
  select s.user_id, s.business_name, s.owner_name, s.about, s.profile_photo, s.cover_photo
  from public.sellers s where s.status = 'active' and s.page_on order by s.business_name
$$;
revoke all on function public.public_brands() from public;
grant execute on function public.public_brands() to anon, authenticated;
