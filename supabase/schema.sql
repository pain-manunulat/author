
-- PAIN MANUNULAT DATABASE
-- Initial database schema

create extension if not exists pgcrypto;

-- 1. AUTHOR ADMINS
create table if not exists public.author_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);

-- 2. STORIES / BOOKS
create table if not exists public.works (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  synopsis text default '',
  category text default 'Other',
  language text default 'English',
  cover_url text,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  featured boolean default false,
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 3. CHAPTERS
create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  title text not null,
  chapter_number integer not null,
  content text not null default '',
  status text not null default 'draft'
    check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(work_id, chapter_number)
);

-- 4. ANNOUNCEMENTS
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  status text not null default 'draft'
    check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz default now()
);

-- 5. READER RATINGS AND REVIEWS
create table if not exists public.reader_feedback (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text default '',
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(work_id, user_id)
);

-- 6. ADMIN CHECK FUNCTION
create or replace function public.is_author_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.author_admins
    where user_id = auth.uid()
  );
$$;

grant execute on function public.is_author_admin()
to authenticated;

-- 7. ENABLE ROW LEVEL SECURITY
alter table public.author_admins enable row level security;
alter table public.works enable row level security;
alter table public.chapters enable row level security;
alter table public.announcements enable row level security;
alter table public.reader_feedback enable row level security;

-- 8. PUBLIC STORY ACCESS
create policy "Public can read published works"
on public.works
for select
to anon, authenticated
using (status = 'published');

create policy "Admins manage works"
on public.works
for all
to authenticated
using (public.is_author_admin())
with check (public.is_author_admin());

-- 9. PUBLIC CHAPTER ACCESS
create policy "Public can read published chapters"
on public.chapters
for select
to anon, authenticated
using (
  status = 'published'
  and exists (
    select 1
    from public.works
    where works.id = chapters.work_id
      and works.status = 'published'
  )
);

create policy "Admins manage chapters"
on public.chapters
for all
to authenticated
using (public.is_author_admin())
with check (public.is_author_admin());

-- 10. ANNOUNCEMENT ACCESS
create policy "Public can read published announcements"
on public.announcements
for select
to anon, authenticated
using (status = 'published');

create policy "Admins manage announcements"
on public.announcements
for all
to authenticated
using (public.is_author_admin())
with check (public.is_author_admin());

-- 11. READER FEEDBACK ACCESS
create policy "Public can read approved feedback"
on public.reader_feedback
for select
to anon, authenticated
using (
  status = 'approved'
  or (
    auth.uid() = user_id
  )
  or public.is_author_admin()
);

create policy "Verified signed-in readers can submit pending feedback"
on public.reader_feedback
for insert
to authenticated
with check (
  auth.uid() = user_id
  and status = 'pending'
  and length(trim(display_name)) > 0
);

create policy "Readers can update their own pending feedback"
on public.reader_feedback
for update
to authenticated
using (
  auth.uid() = user_id
  and status = 'pending'
)
with check (
  auth.uid() = user_id
  and status = 'pending'
);

create policy "Admins manage reader feedback"
on public.reader_feedback
for all
to authenticated
using (public.is_author_admin())
with check (public.is_author_admin());

-- 12. TABLE PERMISSIONS
grant usage on schema public to anon, authenticated;

grant select on
  public.works,
  public.chapters,
  public.announcements,
  public.reader_feedback
to anon, authenticated;

grant insert, update on public.reader_feedback
to authenticated;

grant all on
  public.works,
  public.chapters,
  public.announcements,
  public.reader_feedback
to authenticated;

-- END OF INITIAL SCHEMA
