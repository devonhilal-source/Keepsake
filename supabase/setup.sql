create table public.keepsakes (id uuid primary key default gen_random_uuid(), title text not null check (char_length(title) between 1 and 80), created_at timestamptz not null default now());
create table public.memories (id uuid primary key default gen_random_uuid(), keepsake_id uuid not null references public.keepsakes on delete cascade, taken_on date not null, title text not null check (char_length(title) <= 120), person text not null check (char_length(person) <= 60), note text not null default '' check (char_length(note) <= 1000), path text not null, created_at timestamptz not null default now());
create index on public.memories (keepsake_id, taken_on);
-- No direct table access: you need a keepsake's private link to read or add to it.
alter table public.keepsakes enable row level security;
alter table public.memories enable row level security;
create function public.create_keepsake(t text) returns uuid language sql security definer set search_path = '' as $$ insert into public.keepsakes (title) values (t) returning id $$;
create function public.get_keepsake(k uuid) returns json language sql security definer set search_path = '' as $$
  select json_build_object('title', s.title, 'memories', coalesce((select json_agg(m order by m.taken_on) from public.memories m where m.keepsake_id = s.id), '[]'::json)) from public.keepsakes s where s.id = k $$;
create function public.add_memory(k uuid, d date, t text, who text, msg text, file text) returns void language sql security definer set search_path = '' as $$
  insert into public.memories (keepsake_id, taken_on, title, person, note, path) values (k, d, t, who, msg, file) $$;
grant execute on function public.create_keepsake, public.get_keepsake, public.add_memory to anon;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('photos', 'photos', true, 5242880, array['image/jpeg']);
create policy "anyone can upload photos" on storage.objects for insert to anon with check (bucket_id = 'photos');
