-- 저장공간이 hi 를 넘으면 lo 아래로 내려갈 때까지 지울 채팅 사진·동영상을 오래된 순서로 고른다. 최근 7일 것과 프로필·배경은 고르지 않는다
create or replace function public.old_videos(hi bigint, lo bigint) returns setof text language sql stable security definer set search_path='' as $$
  with o as (select name, coalesce((metadata->>'size')::bigint, 0) as size from storage.objects where bucket_id = 'media'),
  t as (select coalesce(sum(size), 0) as total from o),
  v as (select o.name, m.created_at, m.id,
      coalesce(sum(o.size) over (order by m.created_at, m.id rows between unbounded preceding and 1 preceding), 0) as freed
    from public.messages m join o on o.name = m.path
    where m.kind in ('video', 'image') and m.path = m.chat || '/' || m.id::text and m.created_at < now() - interval '7 days')
  select v.name from v, t where t.total > hi and t.total - v.freed > lo order by v.created_at, v.id limit 500 $$;
revoke all on function public.old_videos(bigint, bigint) from public, anon, authenticated;
grant execute on function public.old_videos(bigint, bigint) to service_role;
