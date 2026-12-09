create table public.finself_transactions (
 id uuid primary key, user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 kind text not null check(kind in ('income','expense')), amount bigint not null check(amount between 1 and 1000000000000),
 category text not null check(char_length(category) between 1 and 60), description text not null default '' check(char_length(description)<=160),
 occurred_on date not null check(occurred_on >= date '2000-01-01'), created_at timestamptz not null default now());
create index finself_transactions_owner_date on public.finself_transactions(user_id,occurred_on desc,created_at desc);
alter table public.finself_transactions enable row level security;
revoke all on public.finself_transactions from public, anon, authenticated;
grant select,insert,update,delete on public.finself_transactions to authenticated;
create policy finself_read_own on public.finself_transactions for select to authenticated using ((select auth.uid())=user_id);
create policy finself_insert_own on public.finself_transactions for insert to authenticated with check ((select auth.uid())=user_id);
create policy finself_update_own on public.finself_transactions for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy finself_delete_own on public.finself_transactions for delete to authenticated using ((select auth.uid())=user_id);
create function public.finself_summary(month_start date,today date) returns table(month_income numeric,month_expense numeric,total_net numeric,entry_count bigint) language sql stable security invoker set search_path='' as $$ select coalesce(sum(amount) filter(where kind='income' and occurred_on>=month_start and occurred_on<=today),0),coalesce(sum(amount) filter(where kind='expense' and occurred_on>=month_start and occurred_on<=today),0),coalesce(sum(case when kind='income' then amount else -amount end) filter(where occurred_on<=today),0),count(*) filter(where occurred_on<=today) from public.finself_transactions where user_id=(select auth.uid()); $$;
revoke all on function public.finself_summary(date,date) from public,anon,authenticated;
grant execute on function public.finself_summary(date,date) to authenticated;