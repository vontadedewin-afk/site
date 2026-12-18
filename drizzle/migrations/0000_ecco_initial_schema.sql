create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users read own roles, admins read all" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create or replace function public.admin_exists()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where role = 'admin') $$;
grant execute on function public.admin_exists() to anon, authenticated, service_role;

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public
as $$ begin new.updated_at = now(); return new; end $$;

-- site settings (single row)
create table public.site_settings (
  id integer primary key default 1 check (id = 1),
  content jsonb not null default '{}'::jsonb,
  theme jsonb not null default '{}'::jsonb,
  effects jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
grant select on public.site_settings to anon;
grant select, update on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "Public reads settings" on public.site_settings for select to anon using (true);
create policy "Signed-in reads settings" on public.site_settings for select to authenticated using (true);
create policy "Admins update settings" on public.site_settings for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create trigger site_settings_touch before update on public.site_settings for each row execute function public.touch_updated_at();
insert into public.site_settings (id) values (1);

-- members
create table public.members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role_title text not null default 'Member',
  description text not null default '',
  avatar_url text not null default '',
  tags jsonb not null default '[]'::jsonb,
  socials jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  show_status boolean not null default true,
  status text not null default 'online',
  card_style text not null default 'padrao',
  accent text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index members_sort_idx on public.members (sort_order, created_at);
grant select on public.members to anon;
grant select, insert, update, delete on public.members to authenticated;
grant all on public.members to service_role;
alter table public.members enable row level security;
create policy "Public reads active members" on public.members for select to anon using (active);
create policy "Signed-in reads members" on public.members for select to authenticated
  using (active or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert members" on public.members for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update members" on public.members for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete members" on public.members for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create trigger members_touch before update on public.members for each row execute function public.touch_updated_at();

-- posts
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  cover_url text not null default '',
  category text not null default 'Novidades',
  link_url text not null default '',
  published boolean not null default false,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index posts_published_idx on public.posts (published, published_at desc);
grant select on public.posts to anon;
grant select, insert, update, delete on public.posts to authenticated;
grant all on public.posts to service_role;
alter table public.posts enable row level security;
create policy "Public reads published posts" on public.posts for select to anon using (published);
create policy "Signed-in reads posts" on public.posts for select to authenticated
  using (published or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert posts" on public.posts for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update posts" on public.posts for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete posts" on public.posts for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create trigger posts_touch before update on public.posts for each row execute function public.touch_updated_at();

-- tracks
create table public.tracks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist text not null default '',
  audio_url text not null,
  cover_url text not null default '',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tracks_sort_idx on public.tracks (sort_order, created_at);
grant select on public.tracks to anon;
grant select, insert, update, delete on public.tracks to authenticated;
grant all on public.tracks to service_role;
alter table public.tracks enable row level security;
create policy "Public reads active tracks" on public.tracks for select to anon using (active);
create policy "Signed-in reads tracks" on public.tracks for select to authenticated
  using (active or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert tracks" on public.tracks for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update tracks" on public.tracks for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete tracks" on public.tracks for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create trigger tracks_touch before update on public.tracks for each row execute function public.touch_updated_at();

insert into public.members (name, role_title, description, tags, sort_order) values
  ('zYnn', 'Fundador', 'Responsável pela equipe e pelo desenvolvimento.', '[{"label":"Líder","icon":"crown"},{"label":"Designer","icon":"palette"},{"label":"Streamer","icon":"video"}]', 1),
  ('Bzxy', 'Líder', '', '[]', 2),
  ('Mxr', 'Streamer', '', '[]', 3),
  ('LZK', 'Designer', '', '[]', 4);