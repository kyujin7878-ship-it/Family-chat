-- 저장공간이 hi 를 넘으면 lo 아래로 내려갈 때까지 지울 채팅 사진·동영상을 오래된 순서로 고른다. 프로필·배경은 채팅 기록이 아니라 해당하지 않는다
create or replace function public.old_videos(hi bigint, lo bigint) returns setof text language sql stable security definer set search_path='' as $$
  with o as (select name, coalesce((metadata->>'size')::bigint, 0) as size from storage.objects where bucket_id = 'media'),
  t as (select coalesce(sum(size), 0) as total from o),
  g as (select m.id, m.created_at, sum(o.size) as size, array_agg(o.name order by o.name) as names -- 큰 동영상은 경로, 경로.1, 경로.2 로 나뉘어 있다
    from public.messages m join o on split_part(o.name, '.', 1) = m.path
    where m.kind in ('video', 'image') and m.path = m.chat || '/' || m.id::text group by m.id, m.created_at),
  v as (select g.*, coalesce(sum(size) over (order by created_at, id rows between unbounded preceding and 1 preceding), 0) as freed from g)
  select n.name from v cross join t cross join lateral unnest(v.names) as n(name) where t.total > hi and t.total - v.freed > lo order by v.created_at, v.id, n.name limit 500 $$;
revoke all on function public.old_videos(bigint, bigint) from public, anon, authenticated;
grant execute on function public.old_videos(bigint, bigint) to service_role;
