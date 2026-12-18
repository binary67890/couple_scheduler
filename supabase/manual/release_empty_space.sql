-- 관리자 전용. 승인받은 두 UUID를 같은 트랜잭션의 SET LOCAL로 지정한다.
-- 자동 마이그레이션 또는 앱 RPC로 등록하지 않는다.
do $$
declare
  member_id uuid := current_setting('trial.member_id')::uuid;
  empty_space uuid := current_setting('trial.empty_space')::uuid;
begin
  perform from public.couple_spaces where id=empty_space for update;
  perform from public.space_members
    where space_id=empty_space and user_id=member_id and is_active for update;
  if not found
    or (select count(*) from public.space_members where space_id=empty_space) <> 1
    or exists (select from public.events where space_id=empty_space)
    or exists (select from public.invitations where space_id=empty_space)
    then raise exception 'not an empty solo space'; end if;
  update public.space_members set is_active=false
    where space_id=empty_space and user_id=member_id and is_active;
  if not found then raise exception 'membership changed'; end if;
end $$;
