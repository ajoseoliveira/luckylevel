-- Creating database schema for Lote 2 features
-- Trigger for auto-filling author_id
create or replace function public.set_author_id() returns trigger
language plpgsql security definer as $$
begin
  if new.author_id is null then new.author_id := auth.uid(); end if;
  return new;
end $$;

drop trigger if exists trg_posts_author on public.posts;
create trigger trg_posts_author before insert on public.posts
for each row execute function public.set_author_id();

-- Post reports table
create table if not exists public.post_reports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null,
  created_at timestamptz not null default now(),
  unique (post_id, reporter_id)
);
alter table public.post_reports enable row level security;
create policy pr_ins on public.post_reports for insert with check (reporter_id = auth.uid());
create policy pr_sel on public.post_reports for select using (reporter_id = auth.uid());

-- UI events table for analytics
create table if not exists public.ui_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.ui_events enable row level security;
create policy events_ins on public.ui_events for insert with check (user_id = auth.uid());
create index if not exists idx_ui_events_user on public.ui_events (user_id, created_at desc);

-- People suggestions function
create or replace function public.suggest_people(_limit int default 10)
returns table (user_id uuid, username text, avatar_url text, mutuals int)
language sql stable as $$
  with my_follows as (
    select following_id from public.follows where follower_id = auth.uid()
  ),
  candidates as (
    select f2.following_id as user_id
    from public.follows f1
    join public.follows f2 on f1.following_id = f2.follower_id
    where f1.follower_id = auth.uid()
      and f2.following_id <> auth.uid()
      and not exists (
        select 1 from public.follows fx
        where fx.follower_id = auth.uid() and fx.following_id = f2.following_id
      )
  )
  select c.user_id, p.username, p.avatar_url, count(*)::int as mutuals
  from candidates c
  left join public.profiles p on p.user_id = c.user_id
  group by c.user_id, p.username, p.avatar_url
  order by mutuals desc
  limit coalesce(_limit, 10);
$$;
