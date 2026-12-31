-- (아직 서버에 적용 전: 적용하려면 주인의 허락이 필요하다. 지금은 앱 화면에서만 막는다)
-- 카톡처럼 보낸 지 24시간 안에만 지울 수 있다. 일정·공지·투표·톡보드 글(meta.bd)은 대화가 아니라서 언제든 올린 사람이 지울 수 있다
drop policy if exists s_del on public.messages;
create policy s_del on public.messages for delete to authenticated
  using (public.is_member() and (created_at > now() - interval '24 hours' or meta ? 'bd')
    and (author = auth.uid() or (kind = 'call' and meta->>'by' = auth.uid()::text and public.can_access(chat))));
