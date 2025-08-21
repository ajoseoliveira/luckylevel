-- USER_SKILLS
alter table public.user_skills enable row level security;

drop policy if exists "Users can view their own skills" on public.user_skills;
drop policy if exists "Users can insert their own skills" on public.user_skills;
drop policy if exists "Users can update their own skills" on public.user_skills;
drop policy if exists "Users can delete their own skills" on public.user_skills;

create policy "Users can view their own skills"
on public.user_skills for select
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = user_skills.user_id
      and p.user_id = auth.uid()
  )
);

create policy "Users can insert their own skills"
on public.user_skills for insert
to authenticated
with check (
  exists (
    select 1 from public.profiles p
    where p.id = user_skills.user_id
      and p.user_id = auth.uid()
  )
);

create policy "Users can update their own skills"
on public.user_skills for update
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = user_skills.user_id
      and p.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.profiles p
    where p.id = user_skills.user_id
      and p.user_id = auth.uid()
  )
);

create policy "Users can delete their own skills"
on public.user_skills for delete
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = user_skills.user_id
      and p.user_id = auth.uid()
  )
);

-- USER_EXPERIENCE
alter table public.user_experience enable row level security;

drop policy if exists "Users can view their own experience" on public.user_experience;
drop policy if exists "Users can insert their own experience" on public.user_experience;
drop policy if exists "Users can update their own experience" on public.user_experience;
drop policy if exists "Users can delete their own experience" on public.user_experience;

create policy "Users can view their own experience"
on public.user_experience for select
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = user_experience.user_id
      and p.user_id = auth.uid()
  )
);

create policy "Users can insert their own experience"
on public.user_experience for insert
to authenticated
with check (
  exists (
    select 1 from public.profiles p
    where p.id = user_experience.user_id
      and p.user_id = auth.uid()
  )
);

create policy "Users can update their own experience"
on public.user_experience for update
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = user_experience.user_id
      and p.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.profiles p
    where p.id = user_experience.user_id
      and p.user_id = auth.uid()
  )
);

create policy "Users can delete their own experience"
on public.user_experience for delete
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = user_experience.user_id
      and p.user_id = auth.uid()
  )
);

-- USER_EDUCATION
alter table public.user_education enable row level security;

drop policy if exists "Users can view their own education" on public.user_education;
drop policy if exists "Users can insert their own education" on public.user_education;
drop policy if exists "Users can update their own education" on public.user_education;
drop policy if exists "Users can delete their own education" on public.user_education;

create policy "Users can view their own education"
on public.user_education for select
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = user_education.user_id
      and p.user_id = auth.uid()
  )
);

create policy "Users can insert their own education"
on public.user_education for insert
to authenticated
with check (
  exists (
    select 1 from public.profiles p
    where p.id = user_education.user_id
      and p.user_id = auth.uid()
  )
);

create policy "Users can update their own education"
on public.user_education for update
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = user_education.user_id
      and p.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.profiles p
    where p.id = user_education.user_id
      and p.user_id = auth.uid()
  )
);

create policy "Users can delete their own education"
on public.user_education for delete
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = user_education.user_id
      and p.user_id = auth.uid()
  )
);
