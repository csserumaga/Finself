create table public.finself_budget_plans (
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 month_start date not null check(extract(day from month_start)=1),
 spending_limit bigint not null check(spending_limit between 0 and 1000000000000),
 next_income_date date not null,
 obligations_reserve bigint not null check(obligations_reserve between 0 and 1000000000000),
 emergency_reserve bigint not null check(emergency_reserve between 0 and 1000000000000),
 primary key(user_id,month_start));
create table public.finself_category_budgets (
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 month_start date not null check(extract(day from month_start)=1),
 category text not null check(char_length(category) between 1 and 60 and category=lower(btrim(category))),
 spending_limit bigint not null check(spending_limit between 0 and 1000000000000),
 primary key(user_id,month_start,category));
alter table public.finself_budget_plans enable row level security;
alter table public.finself_category_budgets enable row level security;
revoke all on public.finself_budget_plans,public.finself_category_budgets from public,anon,authenticated;
grant select,insert,update,delete on public.finself_budget_plans,public.finself_category_budgets to authenticated;
create policy own_plan on public.finself_budget_plans for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy own_category on public.finself_category_budgets for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create function public.finself_budget_expenses(start_date date,end_date date) returns table(category text,spent text)
language sql stable security invoker set search_path='' as $$ select lower(btrim(t.category)),sum(t.amount)::text from public.finself_transactions t where t.user_id=(select auth.uid()) and t.kind='expense' and t.occurred_on between start_date and end_date group by lower(btrim(t.category)); $$;
revoke all on function public.finself_budget_expenses(date,date) from public,anon,authenticated;
grant execute on function public.finself_budget_expenses(date,date) to authenticated;