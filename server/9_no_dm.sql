-- 개인톡은 쓰지 않는다. 단톡방에만 글을 쓸 수 있고, 1:1 은 통화 기록만 남길 수 있다
drop policy if exists s_add on public.messages;
create policy s_add on public.messages for insert to authenticated
  with check (author = auth.uid() and public.can_access(chat) and (chat = 'family' or kind = 'call'));
