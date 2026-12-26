-- 각자 쓰고 있는 앱 버전. 가족 목록의 프로필 사진 아래에 보여 준다. 자기 것만 바꿀 수 있다(m_edit)
alter table public.members add column if not exists ver text check (ver is null or ver ~ '^[0-9.]{1,12}$');
grant update(ver) on public.members to authenticated;
