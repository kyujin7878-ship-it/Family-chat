-- 에이 서버 설정. Supabase > SQL Editor 에 전체를 붙여넣고 Run 한 번.
create table if not exists public.members(
  id uuid primary key references auth.users(id) on delete cascade,
  login text unique not null, name text not null, color int not null default 0,
  owner boolean not null default false, joined_at timestamptz not null default now());
create table if not exists public.messages(
  id uuid primary key, chat text not null,
  author uuid default auth.uid() references public.members(id) on delete set null,
  kind text not null check (kind in ('text','image','video','call')),
  body text not null default '' check (length(body) <= 80000),
  path text, meta jsonb not null default '{}', reply_to uuid,
  created_at timestamptz not null default now());
create index if not exists messages_chat on public.messages(chat, created_at desc);
create table if not exists public.reads(
  chat text not null, member uuid not null default auth.uid() references public.members(id) on delete cascade,
  at timestamptz not null, primary key(chat, member));
create table if not exists public.push_subs(
  endpoint text primary key, member uuid not null default auth.uid() references public.members(id) on delete cascade, sub jsonb not null);
alter table public.push_subs add column if not exists prefs jsonb not null default '{}';
create table if not exists public.app_secret(k text primary key, v text not null);

create or replace function public.is_member() returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.members where id = auth.uid()) $$;
create or replace function public.can_access(c text) returns boolean language sql stable security definer set search_path='' as
$$ select public.is_member() and (c = 'family' or auth.uid()::text = any(string_to_array(c, '_'))) $$;
create or replace function public.storage_used() returns bigint language sql stable security definer set search_path='' as
$$ select case when public.is_member() then coalesce(sum((metadata->>'size')::bigint),0) else 0 end from storage.objects where bucket_id='media' $$;
-- 보낸 시각은 서버 시각으로만 기록
create or replace function public.stamp() returns trigger language plpgsql set search_path='' as
$$ begin new.created_at := now(); return new; end $$;
drop trigger if exists stamp on public.messages;
create trigger stamp before insert on public.messages for each row execute function public.stamp();

alter table public.members enable row level security;
alter table public.messages enable row level security;
alter table public.reads enable row level security;
alter table public.push_subs enable row level security;
alter table public.app_secret enable row level security;

drop policy if exists m_read on public.members;
create policy m_read on public.members for select to authenticated using (public.is_member());
drop policy if exists m_edit on public.members;
create policy m_edit on public.members for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists s_read on public.messages;
create policy s_read on public.messages for select to authenticated using (public.can_access(chat));
drop policy if exists s_add on public.messages;
create policy s_add on public.messages for insert to authenticated with check (author = auth.uid() and public.can_access(chat));
drop policy if exists s_del on public.messages;
create policy s_del on public.messages for delete to authenticated using (author = auth.uid() and public.is_member());
drop policy if exists r_read on public.reads;
create policy r_read on public.reads for select to authenticated using (public.can_access(chat));
drop policy if exists r_add on public.reads;
create policy r_add on public.reads for insert to authenticated with check (member = auth.uid() and public.can_access(chat));
drop policy if exists r_edit on public.reads;
create policy r_edit on public.reads for update to authenticated using (member = auth.uid()) with check (member = auth.uid() and public.can_access(chat));

-- push_subs 와 app_secret 은 서버 함수만 읽고 씀
revoke all on public.members, public.messages, public.reads, public.push_subs, public.app_secret from anon, authenticated;
grant select on public.members, public.messages, public.reads to authenticated;
grant update(name, color) on public.members to authenticated;
grant insert, delete on public.messages to authenticated;
grant insert, update on public.reads to authenticated;
grant all on public.members, public.messages, public.reads, public.push_subs, public.app_secret to service_role;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('media','media',false,52428800,array['application/octet-stream']) on conflict (id) do nothing;
drop policy if exists a_media_read on storage.objects;
create policy a_media_read on storage.objects for select to authenticated
  using (bucket_id='media' and public.can_access((storage.foldername(name))[1]));
drop policy if exists a_media_add on storage.objects;
create policy a_media_add on storage.objects for insert to authenticated
  with check (bucket_id='media' and public.can_access((storage.foldername(name))[1]));
drop policy if exists a_media_del on storage.objects;
create policy a_media_del on storage.objects for delete to authenticated
  using (bucket_id='media' and owner_id = auth.uid()::text);

drop policy if exists a_rt_read on realtime.messages;
create policy a_rt_read on realtime.messages for select to authenticated using (public.can_access(realtime.topic()));
drop policy if exists a_rt_send on realtime.messages;
create policy a_rt_send on realtime.messages for insert to authenticated with check (public.can_access(realtime.topic()));

do $$ declare t text; begin
  foreach t in array array['members','messages','reads'] loop
    if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename=t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop; end $$;

insert into public.app_secret values ('max_members','4') on conflict do nothing;
insert into public.app_secret values ('invite', upper(substr(replace(gen_random_uuid()::text,'-',''),1,10))) on conflict do nothing;
select v as "가족 초대 코드" from public.app_secret where k='invite';
