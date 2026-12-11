-- Run once in the Supabase SQL Editor.
-- Sub categories live under a Main category (Admin > Categories > Sub Category).
create table if not exists public.sub_categories (
  id bigint generated always as identity primary key,
  category_id bigint not null references public.categories(id) on delete cascade,
  name text not null,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  unique (category_id, name)
);
alter table public.sub_categories enable row level security;
drop policy if exists "subcat public read" on public.sub_categories;
drop policy if exists "subcat admin write" on public.sub_categories;
create policy "subcat public read" on public.sub_categories for select to anon, authenticated using (true);
create policy "subcat admin write" on public.sub_categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
