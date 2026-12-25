-- 전화 기록은 마지막에 끊은 사람이 남기지만, 건 사람도 지울 수 있다
drop policy if exists s_del on public.messages;
create policy s_del on public.messages for delete to authenticated
  using (public.is_member() and (author = auth.uid() or (kind = 'call' and meta->>'by' = auth.uid()::text and public.can_access(chat))));
