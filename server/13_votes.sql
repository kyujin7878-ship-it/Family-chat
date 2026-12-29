-- 투표: 누가 무엇을 골랐는지. 고른 내용(c)도 암호문이다. 투표 글 자체는 messages 에 있다
create table if not exists public.votes(
  msg uuid not null references public.messages(id) on delete cascade,
  member uuid not null default auth.uid() references public.members(id) on delete cascade,
  c text not null check (length(c) <= 2000), at timestamptz not null default now(), primary key(msg, member));
alter table public.votes enable row level security;
create policy v_read on public.votes for select to authenticated using (public.is_member());
create policy v_add on public.votes for insert to authenticated with check (member = (select auth.uid()) and public.is_member() and exists(select 1 from public.messages m where m.id = msg and m.chat = 'family'));
create policy v_edit on public.votes for update to authenticated using (member = (select auth.uid())) with check (member = (select auth.uid()) and public.is_member());
revoke all on public.votes from anon, authenticated;
grant select, insert, update on public.votes to authenticated;
grant all on public.votes to service_role;
alter publication supabase_realtime add table public.votes;
