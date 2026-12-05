-- =====================================================================
--  Wedding site – Supabase setup.  Paste this whole file into
--  Supabase → SQL Editor → New query → Run.   (Safe to run again.)
-- =====================================================================

-- 1) Site content (one row, edited from /admin) ------------------------
create table if not exists public.site_content (
  id         int primary key default 1 check (id = 1),
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
drop policy if exists "content: everyone can read" on public.site_content;
drop policy if exists "content: admin insert"      on public.site_content;
drop policy if exists "content: admin update"      on public.site_content;
create policy "content: everyone can read" on public.site_content for select to anon, authenticated using (true);
create policy "content: admin insert"      on public.site_content for insert to authenticated with check (true);
create policy "content: admin update"      on public.site_content for update to authenticated using (true) with check (true);

-- 2) RSVP answers (guests can only SEND, never read) -------------------
create table if not exists public.rsvps (
  id         uuid primary key default gen_random_uuid(),
  key        text not null unique,
  name       text not null check (char_length(name) between 2 and 80),
  attending  text not null check (attending in ('yes','no')),
  side       text not null check (side in ('bride','groom')),
  guests     int  not null default 0 check (guests between 0 and 10),
  phone      text check (char_length(phone) <= 20),
  message    text check (char_length(message) <= 400),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.rsvps enable row level security;
drop policy if exists "rsvps: admin all" on public.rsvps;
create policy "rsvps: admin all" on public.rsvps for all to authenticated using (true) with check (true);

-- Same name + phone answering again updates the earlier answer.
create or replace function public.submit_rsvp(
  p_name text, p_attending text, p_side text, p_guests int, p_phone text, p_message text
) returns text
language plpgsql security definer set search_path = public as $$
declare k text; existed boolean;
begin
  if char_length(trim(coalesce(p_name,''))) < 2 then raise exception 'name required'; end if;
  k := lower(trim(p_name) || '|' || trim(coalesce(p_phone,'')));
  select exists(select 1 from public.rsvps where key = k) into existed;
  insert into public.rsvps(key, name, attending, side, guests, phone, message)
  values (k, trim(p_name), p_attending, p_side,
          case when p_attending = 'yes' then greatest(1, least(coalesce(p_guests,1), 10)) else 0 end,
          nullif(trim(coalesce(p_phone,'')),''), nullif(trim(coalesce(p_message,'')),''))
  on conflict (key) do update set
    attending = excluded.attending, side = excluded.side, guests = excluded.guests,
    phone = excluded.phone, message = excluded.message, updated_at = now();
  return case when existed then 'updated' else 'created' end;
end $$;
revoke all on function public.submit_rsvp(text,text,text,int,text,text) from public;
grant execute on function public.submit_rsvp(text,text,text,int,text,text) to anon, authenticated;

-- 3) Wishes (guests send; only approved ones are public) ---------------
create table if not exists public.wishes (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 2 and 60),
  text       text not null check (char_length(text) between 3 and 300),
  approved   boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.wishes enable row level security;
drop policy if exists "wishes: public read approved" on public.wishes;
drop policy if exists "wishes: guests can send"      on public.wishes;
drop policy if exists "wishes: admin all"            on public.wishes;
create policy "wishes: public read approved" on public.wishes for select to anon, authenticated using (approved = true);
create policy "wishes: guests can send"      on public.wishes for insert to anon, authenticated with check (approved = false);
create policy "wishes: admin all"            on public.wishes for all to authenticated using (true) with check (true);

-- 4) Photos + music storage ---------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 26214400,
        array['image/jpeg','image/png','image/webp','audio/mpeg','audio/mp3','audio/mp4','audio/x-m4a','audio/aac','audio/ogg','audio/wav'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media: public read"  on storage.objects;
drop policy if exists "media: admin insert" on storage.objects;
drop policy if exists "media: admin update" on storage.objects;
drop policy if exists "media: admin delete" on storage.objects;
create policy "media: public read"  on storage.objects for select to anon, authenticated using (bucket_id = 'media');
create policy "media: admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'media');
create policy "media: admin update" on storage.objects for update to authenticated using (bucket_id = 'media');
create policy "media: admin delete" on storage.objects for delete to authenticated using (bucket_id = 'media');
