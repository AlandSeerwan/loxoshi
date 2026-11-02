-- UKH Connect - Migration 0001: foundation (profiles, config lists, admins, helpers, RLS)
-- Run in the Supabase SQL editor (or `supabase db push`). Safe to read top to bottom.

------------------------------------------------------------------
-- Config tables (sample rows are DEMONSTRATION DATA, not official UKH lists)
------------------------------------------------------------------
create table public.departments (
  id serial primary key,
  name text not null unique check (char_length(name) between 1 and 80),
  is_demo boolean not null default true
);
create table public.interests (
  id serial primary key,
  name text not null unique check (char_length(name) between 1 and 40),
  is_demo boolean not null default true
);
create table public.courses (
  id serial primary key,
  name text not null unique check (char_length(name) between 1 and 80),
  is_demo boolean not null default true
);

insert into public.departments (name) values
  ('Demo: Engineering'), ('Demo: Medicine'), ('Demo: Business'), ('Demo: Computer Science');
insert into public.interests (name) values
  ('Movies'), ('Engineering'), ('Sports'), ('Medicine'), ('Programming'), ('Reading'), ('Design');
insert into public.courses (name) values
  ('Demo: Calculus I'), ('Demo: Intro to Programming'), ('Demo: Physics I'), ('Demo: Anatomy');

------------------------------------------------------------------
-- Admins: NO client write policy. Bootstrapped manually in the SQL editor.
------------------------------------------------------------------
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Optional config (e.g. allowed email domain). Empty = restriction disabled.
create table public.app_config (
  key text primary key,
  value text not null
);

------------------------------------------------------------------
-- Profiles: no email column, no role column.
------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 60),
  department_id int references public.departments (id) on delete set null,
  year_of_study smallint check (year_of_study between 1 and 7),
  bio text check (char_length(bio) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profile_interests (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  interest_id int not null references public.interests (id) on delete cascade,
  primary key (profile_id, interest_id)
);
create table public.student_courses (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  course_id int not null references public.courses (id) on delete cascade,
  primary key (profile_id, course_id)
);
create index on public.profile_interests (interest_id);
create index on public.student_courses (course_id);

------------------------------------------------------------------
-- Helper functions (non-recursive building blocks for RLS)
------------------------------------------------------------------
create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = ''
as $$ begin new.updated_at = now(); return new; end $$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

------------------------------------------------------------------
-- New user: create profile automatically (display name from signup metadata)
------------------------------------------------------------------
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare n text;
begin
  n := left(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 60);
  if n = '' then n := 'Student'; end if;
  insert into public.profiles (id, display_name) values (new.id, n);
  return new;
end $$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

------------------------------------------------------------------
-- Optional email-domain restriction (disabled while app_config has no row).
-- Enforced on auth.users so direct API signups cannot bypass it.
-- To enable: insert into public.app_config values ('allowed_email_domain','example.edu');
------------------------------------------------------------------
create function public.enforce_email_domain() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare d text;
begin
  select value into d from public.app_config where key = 'allowed_email_domain';
  if d is not null and d <> '' and lower(split_part(new.email, '@', 2)) <> lower(d) then
    raise exception 'Registration is limited to the configured email domain.';
  end if;
  return new;
end $$;
revoke all on function public.enforce_email_domain() from public, anon, authenticated;

create trigger enforce_email_domain_trg before insert on auth.users
  for each row execute function public.enforce_email_domain();

------------------------------------------------------------------
-- Row Level Security
------------------------------------------------------------------
alter table public.departments enable row level security;
alter table public.interests enable row level security;
alter table public.courses enable row level security;
alter table public.admins enable row level security;
alter table public.app_config enable row level security;
alter table public.profiles enable row level security;
alter table public.profile_interests enable row level security;
alter table public.student_courses enable row level security;

-- Config lists: signed-in read; admin write
create policy "read departments" on public.departments for select to authenticated using (true);
create policy "read interests"   on public.interests   for select to authenticated using (true);
create policy "read courses"     on public.courses     for select to authenticated using (true);
create policy "admin write departments" on public.departments for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admin write interests" on public.interests for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admin write courses" on public.courses for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- admins / app_config: admins may read; nobody writes through the API
create policy "admin read admins" on public.admins for select to authenticated using (public.is_admin());
create policy "admin read config" on public.app_config for select to authenticated using (public.is_admin());

-- Profiles: signed-in read; update own row only; inserts only via trigger
create policy "read profiles" on public.profiles for select to authenticated using (true);
create policy "update own profile" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Profile interests / courses: read all signed-in; write only own
create policy "read profile_interests" on public.profile_interests for select to authenticated using (true);
create policy "own profile_interests insert" on public.profile_interests for insert to authenticated
  with check (profile_id = auth.uid());
create policy "own profile_interests delete" on public.profile_interests for delete to authenticated
  using (profile_id = auth.uid());
create policy "read student_courses" on public.student_courses for select to authenticated using (true);
create policy "own student_courses insert" on public.student_courses for insert to authenticated
  with check (profile_id = auth.uid());
create policy "own student_courses delete" on public.student_courses for delete to authenticated
  using (profile_id = auth.uid());

------------------------------------------------------------------
-- Table privileges: anon gets nothing; authenticated only what policies allow
------------------------------------------------------------------
revoke all on all tables in schema public from anon, authenticated;
grant select on public.departments, public.interests, public.courses to authenticated;
grant insert, update, delete on public.departments, public.interests, public.courses to authenticated;
grant select on public.admins, public.app_config to authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, department_id, year_of_study, bio) on public.profiles to authenticated;
grant select, insert, delete on public.profile_interests, public.student_courses to authenticated;
grant usage, select on all sequences in schema public to authenticated;
