-- Trending page: top sellers of the last 24 hours, then most viewed products.
-- Run this alone in the Supabase SQL Editor (safe to run more than once).

create or replace function public.product_demand_24h() returns table (product_id bigint, units bigint)
language sql stable security definer set search_path = public as $$
  select (i->>'id')::bigint as product_id, sum(coalesce((i->>'q')::int,1))::bigint as units
  from public.orders o, jsonb_array_elements(o.items) i
  where o.status <> 'rejected' and o.created_at > now() - interval '24 hours' and (i->>'id') ~ '^[0-9]+$'
  group by 1
$$;
revoke all on function public.product_demand_24h() from public;
grant execute on function public.product_demand_24h() to anon, authenticated;

create table if not exists public.product_views (
  id bigint generated always as identity primary key,
  product_id bigint not null,
  viewed_at timestamptz not null default now()
);
create index if not exists product_views_pid_idx on public.product_views (product_id);
alter table public.product_views enable row level security; -- no policies: only the two functions below can use it

create or replace function public.track_product_view(p_id bigint) returns void
language sql security definer set search_path = public as $$
  insert into public.product_views (product_id) select p_id where exists (select 1 from public.products where id = p_id)
$$;
revoke all on function public.track_product_view(bigint) from public;
grant execute on function public.track_product_view(bigint) to anon, authenticated;

create or replace function public.product_views_rank() returns table (product_id bigint, views bigint)
language sql stable security definer set search_path = public as $$
  select product_id, count(*)::bigint as views from public.product_views group by 1
$$;
revoke all on function public.product_views_rank() from public;
grant execute on function public.product_views_rank() to anon, authenticated;
