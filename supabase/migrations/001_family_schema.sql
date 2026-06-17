-- شغّل هذا الملف داخل Supabase SQL Editor.
-- لا تضع service_role key داخل الواجهة. الواجهة تستخدم anon public key فقط.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.user_id = auth.uid()
  );
$$;

create table if not exists public.persons (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  full_name text not null,
  given_name text,
  family_name text,
  kunya text,
  gender text not null default 'unknown' check (gender in ('male', 'female', 'unknown')),
  life_status text not null default 'unknown' check (life_status in ('alive', 'deceased', 'unknown')),
  birth_date text,
  birth_date_precision text not null default 'unknown' check (birth_date_precision in ('day', 'month', 'year', 'approx', 'unknown')),
  death_date text,
  death_date_precision text not null default 'unknown' check (death_date_precision in ('day', 'month', 'year', 'approx', 'unknown')),
  biography text,
  profile_photo_url text,
  visibility text not null default 'public' check (visibility in ('public', 'draft', 'private')),
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint full_name_not_blank check (length(trim(full_name)) > 0),
  constraint slug_format check (length(trim(slug)) > 0)
);

create table if not exists public.parent_child_relations (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.persons(id) on delete cascade,
  child_id uuid not null references public.persons(id) on delete cascade,
  role text not null default 'unknown' check (role in ('father', 'mother', 'guardian', 'unknown')),
  relation_type text not null default 'biological',
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) default auth.uid(),
  constraint no_self_parent check (parent_id <> child_id),
  constraint unique_parent_child_role unique (parent_id, child_id, role)
);

create table if not exists public.marriages (
  id uuid primary key default gen_random_uuid(),
  spouse_a_id uuid not null references public.persons(id) on delete cascade,
  spouse_b_id uuid not null references public.persons(id) on delete cascade,
  status text not null default 'unknown' check (status in ('active', 'divorced', 'ended_by_death', 'unknown')),
  married_on text,
  married_on_precision text not null default 'unknown' check (married_on_precision in ('day', 'month', 'year', 'approx', 'unknown')),
  ended_on text,
  ended_on_precision text not null default 'unknown' check (ended_on_precision in ('day', 'month', 'year', 'approx', 'unknown')),
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) default auth.uid(),
  constraint no_self_marriage check (spouse_a_id <> spouse_b_id)
);

-- يمنع تكرار نفس الزوجين بعكس الترتيب، لكنه يسمح بسجل جديد لو احتجت لاحقاً تضيف حقل sequence.
create unique index if not exists unique_marriage_pair
on public.marriages (least(spouse_a_id, spouse_b_id), greatest(spouse_a_id, spouse_b_id));

create table if not exists public.places (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null default 'cemetery',
  city text,
  region text,
  country text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) default auth.uid(),
  constraint place_name_not_blank check (length(trim(name)) > 0)
);

create table if not exists public.burials (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null unique references public.persons(id) on delete cascade,
  place_id uuid not null references public.places(id) on delete restrict,
  buried_on text,
  buried_on_precision text not null default 'unknown' check (buried_on_precision in ('day', 'month', 'year', 'approx', 'unknown')),
  grave_reference text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id)
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_persons_updated_at on public.persons;
create trigger set_persons_updated_at
before update on public.persons
for each row execute function public.set_updated_at();

create index if not exists persons_full_name_idx on public.persons using gin (to_tsvector('simple', full_name));
create index if not exists persons_visibility_idx on public.persons (visibility);
create index if not exists parent_child_parent_idx on public.parent_child_relations(parent_id);
create index if not exists parent_child_child_idx on public.parent_child_relations(child_id);
create index if not exists marriages_a_idx on public.marriages(spouse_a_id);
create index if not exists marriages_b_idx on public.marriages(spouse_b_id);

alter table public.admin_users enable row level security;
alter table public.persons enable row level security;
alter table public.parent_child_relations enable row level security;
alter table public.marriages enable row level security;
alter table public.places enable row level security;
alter table public.burials enable row level security;

-- admin_users
create policy "admin users can see themselves"
on public.admin_users for select
to authenticated
using (user_id = auth.uid());

-- persons
create policy "public can read published persons"
on public.persons for select
to anon, authenticated
using (visibility = 'public' or public.is_admin());

create policy "admins can insert persons"
on public.persons for insert
to authenticated
with check (public.is_admin());

create policy "admins can update persons"
on public.persons for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "admins can delete persons"
on public.persons for delete
to authenticated
using (public.is_admin());

-- parent_child_relations
create policy "public can read published parent child relations"
on public.parent_child_relations for select
to anon, authenticated
using (
  public.is_admin()
  or (
    exists (select 1 from public.persons p where p.id = parent_id and p.visibility = 'public')
    and exists (select 1 from public.persons c where c.id = child_id and c.visibility = 'public')
  )
);

create policy "admins can insert parent child relations"
on public.parent_child_relations for insert
to authenticated
with check (public.is_admin());

create policy "admins can update parent child relations"
on public.parent_child_relations for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "admins can delete parent child relations"
on public.parent_child_relations for delete
to authenticated
using (public.is_admin());

-- marriages
create policy "public can read published marriages"
on public.marriages for select
to anon, authenticated
using (
  public.is_admin()
  or (
    exists (select 1 from public.persons a where a.id = spouse_a_id and a.visibility = 'public')
    and exists (select 1 from public.persons b where b.id = spouse_b_id and b.visibility = 'public')
  )
);

create policy "admins can insert marriages"
on public.marriages for insert
to authenticated
with check (public.is_admin());

create policy "admins can update marriages"
on public.marriages for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "admins can delete marriages"
on public.marriages for delete
to authenticated
using (public.is_admin());

-- places
create policy "public can read places"
on public.places for select
to anon, authenticated
using (true);

create policy "admins can insert places"
on public.places for insert
to authenticated
with check (public.is_admin());

create policy "admins can update places"
on public.places for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "admins can delete places"
on public.places for delete
to authenticated
using (public.is_admin());

-- burials
create policy "public can read published burials"
on public.burials for select
to anon, authenticated
using (
  public.is_admin()
  or exists (select 1 from public.persons p where p.id = person_id and p.visibility = 'public')
);

create policy "admins can insert burials"
on public.burials for insert
to authenticated
with check (public.is_admin());

create policy "admins can update burials"
on public.burials for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "admins can delete burials"
on public.burials for delete
to authenticated
using (public.is_admin());

-- بيانات تجريبية اختيارية. احذفها إن أردت قاعدة نظيفة.
insert into public.persons (slug, full_name, given_name, family_name, kunya, gender, life_status, birth_date, birth_date_precision, visibility, biography)
values
  ('ahmad-bin-mahmoud-demo', 'أحمد بن محمود', 'أحمد', 'آل النجار', 'أبو خالد', 'male', 'deceased', '1940', 'year', 'public', 'سجل تجريبي يمكن حذفه لاحقاً.'),
  ('fatima-bint-saleh-demo', 'فاطمة بنت صالح', 'فاطمة', 'آل النجار', null, 'female', 'deceased', '1944', 'year', 'public', 'سجل تجريبي.'),
  ('khalid-bin-ahmad-demo', 'خالد بن أحمد', 'خالد', 'آل النجار', null, 'male', 'alive', '1970', 'year', 'public', 'سجل تجريبي.')
on conflict (slug) do nothing;

insert into public.parent_child_relations (parent_id, child_id, role)
select p1.id, p3.id, 'father'
from public.persons p1, public.persons p3
where p1.slug = 'ahmad-bin-mahmoud-demo' and p3.slug = 'khalid-bin-ahmad-demo'
on conflict do nothing;

insert into public.parent_child_relations (parent_id, child_id, role)
select p2.id, p3.id, 'mother'
from public.persons p2, public.persons p3
where p2.slug = 'fatima-bint-saleh-demo' and p3.slug = 'khalid-bin-ahmad-demo'
on conflict do nothing;

insert into public.marriages (spouse_a_id, spouse_b_id, status)
select p1.id, p2.id, 'ended_by_death'
from public.persons p1, public.persons p2
where p1.slug = 'ahmad-bin-mahmoud-demo' and p2.slug = 'fatima-bint-saleh-demo'
on conflict do nothing;
