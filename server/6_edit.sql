-- 자기가 보낸 메시지의 내용(암호문)만 고칠 수 있다
grant update(body) on public.messages to authenticated;
drop policy if exists s_edit on public.messages;
create policy s_edit on public.messages for update to authenticated
  using (author = auth.uid() and kind <> 'call' and public.can_access(chat))
  with check (author = auth.uid() and kind <> 'call' and public.can_access(chat));
