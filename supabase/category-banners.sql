-- Run once in the Supabase SQL Editor.
-- Lets every home category page (Kitchen, Fashion, Home, Beauty, Accessories, Gadgets)
-- have its own Promo banners and Slider, set in Admin > Promo Banners / Slider.
-- page = ''  -> the For You (home) page. page = 'Kitchen' etc. -> that category page.
alter table public.promo_banners add column if not exists page text not null default '';
alter table public.hero_slides   add column if not exists page text not null default '';

-- the limit of 10 is now counted per page
create or replace function public.promo_banners_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.promo_banners where page = new.page) >= 10 then raise exception 'Maximum 10 promo banners per page'; end if;
  return new;
end $$;
create or replace function public.hero_slides_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.hero_slides where page = new.page) >= 10 then raise exception 'Maximum 10 slides per page'; end if;
  return new;
end $$;
