begin;

create table public.profiles (
  id uuid primary key references auth.users(id),
  nickname text,
  color text
);
create table public.couple_spaces (
  id uuid primary key default gen_random_uuid(),
  time_zone text not null default 'Asia/Seoul' check (time_zone = 'Asia/Seoul')
);
create table public.space_members (
  space_id uuid references public.couple_spaces,
  user_id uuid references public.profiles,
  slot smallint not null check (slot in (1,2)),
  is_active boolean not null default true,
  primary key (space_id,user_id)
);
create unique index one_active_space on public.space_members(user_id) where is_active;
create unique index two_active_members on public.space_members(space_id,slot) where is_active;

create table public.invitations (
  token_hash bytea primary key,
  space_id uuid not null,
  issuer uuid not null,
  recipient uuid not null references auth.users(id) check (recipient <> issuer),
  created_at timestamptz not null default clock_timestamp(),
  expires_at timestamptz not null check (isfinite(expires_at) and expires_at > created_at),
  decision text check (decision in ('accepted','declined')),
  decided_at timestamptz,
  check ((decision is null) = (decided_at is null)),
  foreign key (space_id,issuer) references public.space_members
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.couple_spaces,
  title text not null check (title ~ '[^[:space:]]' and char_length(btrim(title)) between 1 and 100),
  memo text check (char_length(memo) <= 2000),
  all_day boolean not null,
  start_date date, end_date date,
  starts_at timestamptz(3), ends_at timestamptz(3),
  check (case when all_day then
    start_date is not null and end_date is not null and start_date <= end_date
    and start_date >= date '0001-01-01' and end_date <= date '9999-12-31'
    and starts_at is null and ends_at is null
  else starts_at is not null and ends_at is not null and starts_at < ends_at
    and starts_at >= timestamptz '0001-01-01 00:00:00+00'
    and ends_at <= timestamptz '9999-12-31 15:00:00+00'
    and start_date is null and end_date is null end),
  status text not null default 'active' check (status in ('active','cancellation_requested','cancelled','trashed')),
  version integer not null default 1 check (version > 0),
  created_by uuid not null, created_at timestamptz not null default now(),
  updated_by uuid not null, updated_at timestamptz not null default now(),
  trashed_by uuid, trashed_at timestamptz,
  check ((status = 'trashed') = (trashed_by is not null) and (trashed_by is null) = (trashed_at is null)),
  unique (space_id,id),
  foreign key (space_id,created_by) references public.space_members,
  foreign key (space_id,updated_by) references public.space_members,
  foreign key (space_id,trashed_by) references public.space_members
);
create table public.event_audit_logs (
  space_id uuid not null, event_id uuid not null, event_version integer not null,
  actor uuid not null, acted_at timestamptz not null,
  action text not null check (action in ('created','updated')),
  primary key (space_id,event_id,event_version),
  foreign key (space_id,event_id) references public.events(space_id,id),
  foreign key (space_id,actor) references public.space_members
);
create table public.event_confirmations (
  space_id uuid not null, event_id uuid not null, event_version integer not null,
  user_id uuid not null, confirmed_at timestamptz not null default clock_timestamp(),
  primary key (space_id,event_id,event_version,user_id),
  foreign key (space_id,event_id,event_version) references public.event_audit_logs,
  foreign key (space_id,user_id) references public.space_members
);

-- 소속 조회는 자기 세션만 사용하고 RLS의 재귀 호출을 피한다.
create function public.my_space() returns uuid language sql stable security definer set search_path = ''
as $$ select space_id from public.space_members where user_id = auth.uid() and is_active $$;

do $$
declare t text;
begin
  foreach t in array array['profiles','couple_spaces','space_members','invitations','events','event_confirmations','event_audit_logs'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from public, anon, authenticated',t);
    if t <> 'invitations' then
      execute format('grant select on public.%I to authenticated',t);
    end if;
  end loop;
end $$;
create policy own_space on public.couple_spaces for select to authenticated using (id = (select public.my_space()));
create policy members on public.space_members for select to authenticated using (is_active and space_id = (select public.my_space()));
create policy profiles on public.profiles for select to authenticated using (
  id = (select auth.uid()) or exists (select from public.space_members m where m.user_id = profiles.id)
);
create policy events on public.events for select to authenticated using (space_id = (select public.my_space()));
create policy confirmations on public.event_confirmations for select to authenticated using (space_id = (select public.my_space()));
create policy logs on public.event_audit_logs for select to authenticated using (space_id = (select public.my_space()));

create function public.create_space() returns uuid language plpgsql security definer set search_path = '' as $$
declare s uuid;
begin
  if auth.uid() is null or public.my_space() is not null then raise exception 'unavailable'; end if;
  insert into public.profiles(id) values(auth.uid()) on conflict do nothing;
  insert into public.couple_spaces default values returning id into s;
  insert into public.space_members values(s,auth.uid(),1,true);
  return s;
end $$;

create function public.issue_invite(target uuid, expiry timestamptz) returns uuid
language plpgsql security definer set search_path = '' as $$
declare s uuid := public.my_space(); token uuid := gen_random_uuid();
begin
  perform from public.couple_spaces where id=s for update;
  if s is null or target=auth.uid() or expiry <= clock_timestamp()
    or (select count(*) from public.space_members where space_id=s and is_active) <> 1
    then raise exception 'unavailable'; end if;
  insert into public.invitations(token_hash,space_id,issuer,recipient,expires_at)
    values(sha256(uuid_send(token)),s,auth.uid(),target,expiry);
  return token;
exception when foreign_key_violation then raise exception 'unavailable';
end $$;

-- 응답을 생략하면 대상 계정에만 공간을 미리 보여 준다.
create function public.respond_invite(token uuid, accept boolean default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare i public.invitations; free_slot smallint;
begin
  select * into i from public.invitations where token_hash=sha256(uuid_send(token))
    and recipient=auth.uid() and decision is null for update;
  if not found or public.my_space() is not null then raise exception 'unavailable'; end if;
  perform from public.couple_spaces where id=i.space_id for update;
  select 3-slot into free_slot from public.space_members
    where space_id=i.space_id and user_id=i.issuer and is_active for update;
  if free_slot is null or i.expires_at <= clock_timestamp() or exists (
    select from public.space_members where space_id=i.space_id and slot=free_slot and is_active
  ) then raise exception 'unavailable'; end if;
  if accept is null then return i.space_id; end if;
  if accept then
    insert into public.profiles(id) values(auth.uid()) on conflict do nothing;
    insert into public.space_members values(i.space_id,auth.uid(),free_slot,true);
  end if;
  update public.invitations set decision=case when accept then 'accepted' else 'declined' end,
    decided_at=clock_timestamp() where token_hash=i.token_hash and expires_at>clock_timestamp();
  if not found then raise exception 'unavailable'; end if;
  return i.space_id;
end $$;

-- 모든 쓰기는 소속과 버전을 서버에서 확인한다. 일반 사용자에게 직접 DML을 허용하지 않는다.
create function public.save_event(
  p_title text, p_memo text, p_all_day boolean, p_start_date date, p_end_date date,
  p_starts_at timestamptz(3), p_ends_at timestamptz(3), p_id uuid default null, expected integer default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare s uuid; e public.events;
begin
  select space_id into s from public.space_members where user_id=auth.uid() and is_active for share;
  if s is null then raise exception 'unavailable'; end if;
  if p_id is null then
    insert into public.events(space_id,title,memo,all_day,start_date,end_date,starts_at,ends_at,created_by,updated_by)
      values(s,btrim(p_title),p_memo,p_all_day,p_start_date,p_end_date,p_starts_at,p_ends_at,auth.uid(),auth.uid())
      returning * into e;
  else
    select * into e from public.events where space_id=s and id=p_id and version=expected and status='active' for update;
    if not found then raise exception 'unavailable'; end if;
    if (e.title,e.memo,e.all_day,e.start_date,e.end_date,e.starts_at,e.ends_at) is not distinct from
      (btrim(p_title),p_memo,p_all_day,p_start_date,p_end_date,p_starts_at::timestamptz(3),p_ends_at::timestamptz(3))
      then return e.id; end if;
    update public.events set title=btrim(p_title),memo=p_memo,all_day=p_all_day,start_date=p_start_date,
      end_date=p_end_date,starts_at=p_starts_at,ends_at=p_ends_at,version=version+1,
      updated_by=auth.uid(),updated_at=clock_timestamp() where id=p_id returning * into e;
  end if;
  insert into public.event_audit_logs values(s,e.id,e.version,auth.uid(),e.updated_at,
    case when e.version=1 then 'created' else 'updated' end);
  return e.id;
end $$;

create function public.set_confirmation(p_id uuid, expected integer, confirmed boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare s uuid;
begin
  select space_id into s from public.space_members where user_id=auth.uid() and is_active for share;
  perform from public.events where space_id=s and id=p_id and version=expected and status='active' for update;
  if not found or confirmed is null then raise exception 'unavailable'; end if;
  if confirmed then
    insert into public.event_confirmations(space_id,event_id,event_version,user_id)
      values(s,p_id,expected,auth.uid()) on conflict do nothing;
  else
    delete from public.event_confirmations where space_id=s and event_id=p_id and event_version=expected and user_id=auth.uid();
  end if;
end $$;

create view public.event_completion with (security_invoker=true) as
  select e.space_id,e.id,e.version,count(m.user_id)=2 as complete
  from public.events e left join public.event_confirmations c
    on (c.space_id,c.event_id,c.event_version)=(e.space_id,e.id,e.version)
  left join public.space_members m on (m.space_id,m.user_id)=(c.space_id,c.user_id) and m.is_active
  group by e.id;
revoke all on public.event_completion from public,anon,authenticated;
grant select on public.event_completion to authenticated;

-- ADR-004 확정 전 휴지통 이동 RPC를 제공하지 않는다.
create function public.restore_event(p_id uuid, expected integer) returns void
language plpgsql security definer set search_path = '' as $$
declare s uuid;
begin
  select space_id into s from public.space_members where user_id=auth.uid() and is_active for share;
  update public.events set status='active',trashed_at=null,trashed_by=null
    where space_id=s and id=p_id and version=expected and status='trashed';
  if not found then raise exception 'unavailable'; end if;
end $$;

do $$
declare f regprocedure;
begin
  foreach f in array array[
    'public.my_space()'::regprocedure,'public.create_space()'::regprocedure,
    'public.issue_invite(uuid,timestamptz)'::regprocedure,'public.respond_invite(uuid,boolean)'::regprocedure,
    'public.save_event(text,text,boolean,date,date,timestamptz,timestamptz,uuid,integer)'::regprocedure,
    'public.set_confirmation(uuid,integer,boolean)'::regprocedure,'public.restore_event(uuid,integer)'::regprocedure
  ] loop
    execute format('revoke all on function %s from public,anon,authenticated',f);
    execute format('grant execute on function %s to authenticated',f);
  end loop;
end $$;
-- 같은 스냅샷에서 현재 버전 확인과 구성원을 읽는다. 호출자의 RLS를 그대로 적용한다.
create function public.calendar_data() returns jsonb language sql stable security invoker
set search_path = '' set timezone = 'UTC' as $$
  select jsonb_build_object(
    'viewer',auth.uid(), 'spaceId',public.my_space(),
    'members',coalesce((select jsonb_agg(jsonb_build_object(
      'spaceId',space_id,'userId',user_id,'isActive',is_active) order by slot)
      from public.space_members where is_active),'[]'),
    'events',coalesce((select jsonb_agg(jsonb_build_object(
      'id',id,'spaceId',space_id,'version',version,'title',title,'memo',memo,'status',status,
      'createdAt',created_at,'createdBy',created_by,'updatedAt',updated_at,'updatedBy',updated_by,
      'trashedBy',trashed_by,'trashedAt',trashed_at,
      'time',case when all_day then jsonb_build_object('allDay',true,'startDate',start_date,'endDate',end_date)
        else jsonb_build_object('allDay',false,'startsAt',to_char(starts_at,'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
        'endsAt',to_char(ends_at,'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')) end
    )) from public.events where status='active'),'[]'),
    'confirmations',coalesce((select jsonb_agg(jsonb_build_object(
      'eventId',c.event_id,'eventVersion',c.event_version,'userId',c.user_id,'confirmedAt',c.confirmed_at))
      from public.event_confirmations c join public.events e
        on (c.space_id,c.event_id,c.event_version)=(e.space_id,e.id,e.version)
      where e.status='active'),'[]')
  )
$$;
revoke all on function public.calendar_data() from public,anon,authenticated;
grant execute on function public.calendar_data() to authenticated;

commit;
