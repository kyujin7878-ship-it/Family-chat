-- 로그인 상태. 로그아웃 버튼을 누르면 false, 로그인하면 true
alter table public.members add column if not exists active boolean not null default true;
grant update(active) on public.members to authenticated;
