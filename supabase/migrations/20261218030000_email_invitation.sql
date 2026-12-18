begin;

-- UUID 입력 경로도 닫아 사용자 존재 여부를 우회 확인할 수 없게 한다.
drop function public.issue_invite(uuid, timestamptz);

create function public.issue_invite(target_email text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  s uuid := public.my_space();
  token uuid := gen_random_uuid();
  address text := lower(btrim(target_email));
  issued timestamptz;
begin
  if s is null or address is null or length(address) > 254
    or address !~ '^[^@[:space:]]+@[^@[:space:]]+$' then
    raise exception 'unavailable';
  end if;
  perform from public.couple_spaces where id=s for update;
  if public.my_space() is distinct from s
    or (select count(*) from public.space_members where space_id=s and is_active) <> 1
    then raise exception 'unavailable'; end if;

  -- 발급 시점의 확인된 계정에만 귀속한다. 미등록·본인도 같은 형식의 난수를 받는다.
  issued := clock_timestamp();
  insert into public.invitations(token_hash,space_id,issuer,recipient,created_at,expires_at)
    select sha256(uuid_send(token)),s,auth.uid(),u.id,issued,issued + interval '24 hours'
    from auth.users u
    where lower(u.email)=address and u.id<>auth.uid() and u.email_confirmed_at is not null
      and u.deleted_at is null and not u.is_sso_user;
  return token;
end $$;
revoke all on function public.issue_invite(text) from public, anon;
grant execute on function public.issue_invite(text) to authenticated;

commit;
