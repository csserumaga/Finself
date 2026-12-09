create table public.finself_accounts (
 id uuid primary key, user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 name text not null check(char_length(btrim(name)) between 1 and 80),
 kind text not null check(kind in ('cash','bank','mobile_money','savings','investment','property','other_asset','loan','other_liability')),
 account_group text generated always as (case when kind in ('cash','bank','mobile_money','savings') then 'liquid' when kind in ('loan','other_liability') then 'liability' else 'asset' end) stored,
 opening_balance bigint not null check(opening_balance between 0 and 1000000000000),
 opening_date date not null check(opening_date >= date '2000-01-01'),created_at timestamptz not null default now(),unique(user_id,id,account_group));
alter table public.finself_accounts enable row level security;
revoke all on public.finself_accounts from public,anon,authenticated;
grant select,insert,update,delete on public.finself_accounts to authenticated;
create policy accounts_read on public.finself_accounts for select to authenticated using ((select auth.uid())=user_id);
create policy accounts_insert on public.finself_accounts for insert to authenticated with check ((select auth.uid())=user_id);
create policy accounts_update on public.finself_accounts for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy accounts_delete on public.finself_accounts for delete to authenticated using ((select auth.uid())=user_id);
alter table public.finself_transactions add column account_id uuid;
alter table public.finself_transactions add column linked_group text generated always as ('liquid'::text) stored;
alter table public.finself_transactions add constraint transaction_account_owner foreign key (user_id,account_id,linked_group) references public.finself_accounts(user_id,id,account_group) on delete no action deferrable initially immediate;
create index finself_transactions_account_date on public.finself_transactions(user_id,account_id,occurred_on);
create function public.finself_positions(as_of date) returns table(id uuid,name text,kind text,account_group text,opening_balance text,opening_date date,balance text,linked_count bigint)
language sql stable security invoker set search_path='' as $$ select a.id,a.name,a.kind,a.account_group,a.opening_balance::text,a.opening_date,(a.opening_balance+coalesce(sum(case when t.occurred_on>=a.opening_date and t.occurred_on<=as_of then case when t.kind='income' then t.amount else -t.amount end else 0 end),0))::text,count(t.id) from public.finself_accounts a left join public.finself_transactions t on t.user_id=a.user_id and t.account_id=a.id where a.user_id=(select auth.uid()) and a.opening_date<=as_of group by a.id order by a.created_at,a.id; $$;
revoke all on function public.finself_positions(date) from public,anon,authenticated;
grant execute on function public.finself_positions(date) to authenticated;