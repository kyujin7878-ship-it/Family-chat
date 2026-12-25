-- 기본 배경 그림(docs/bg.bin)을 여는 열쇠. app_secret 의 bgkey 값을 가족에게만 준다
create or replace function public.bg_key() returns text language sql stable security definer set search_path='' as
$$ select v from public.app_secret where k = 'bgkey' and public.is_member() $$;
revoke all on function public.bg_key() from public, anon;
grant execute on function public.bg_key() to authenticated;
