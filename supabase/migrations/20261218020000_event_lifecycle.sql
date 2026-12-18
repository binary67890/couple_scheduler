begin;

create table public.cancellation_requests (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null,
  event_id uuid not null,
  event_version integer not null,
  requested_by uuid not null,
  requested_at timestamptz not null default clock_timestamp(),
  reason text,
  decision text check (decision in ('approve','reject','withdraw')),
  decided_by uuid,
  decided_at timestamptz,
  foreign key (space_id,event_id,event_version) references public.event_audit_logs,
  foreign key (space_id,requested_by) references public.space_members,
  foreign key (space_id,decided_by) references public.space_members,
  check ((decision is null) = (decided_by is null) and (decision is null) = (decided_at is null)),
  check ((decision = 'withdraw') = (requested_by = decided_by))
);
create unique index one_pending_cancellation on public.cancellation_requests(event_id) where decision is null;
alter table public.cancellation_requests enable row level security;
revoke all on public.cancellation_requests from public,anon,authenticated;
grant select on public.cancellation_requests to authenticated;
create policy member_requests on public.cancellation_requests for select to authenticated
  using (space_id = (select public.my_space()));

-- 복원 시 events의 휴지통 표시가 해제되어도 이동자와 시점은 남긴다.
create table public.event_trash_logs (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null,
  event_id uuid not null,
  event_version integer not null,
  trashed_by uuid not null,
  trashed_at timestamptz not null,
  foreign key (space_id,event_id,event_version) references public.event_audit_logs,
  foreign key (space_id,trashed_by) references public.space_members
);
alter table public.event_trash_logs enable row level security;
revoke all on public.event_trash_logs from public,anon,authenticated;
grant select on public.event_trash_logs to authenticated;
create policy member_trash_logs on public.event_trash_logs for select to authenticated
  using (space_id = (select public.my_space()));

create or replace view public.event_completion with (security_invoker=true) as
  select e.space_id,e.id,e.version,e.status <> 'cancelled' and count(m.user_id)=2 as complete
  from public.events e left join public.event_confirmations c
    on (c.space_id,c.event_id,c.event_version)=(e.space_id,e.id,e.version)
  left join public.space_members m on (m.space_id,m.user_id)=(c.space_id,c.user_id) and m.is_active
  group by e.id;

-- save_event, set_confirmation, restore_event와 같은 행에서 직렬화한다.
create function public.event_action(p_id uuid, expected integer, p_action text,
  p_request uuid default null, p_reason text default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  s uuid;
  e public.events;
  r public.cancellation_requests;
  completed boolean;
begin
  select space_id into s from public.space_members where user_id=actor and is_active for share;
  select * into e from public.events where space_id=s and id=p_id and version=expected for update;
  if not found then raise exception 'unavailable'; end if;

  if p_action='copy' and e.status='cancelled' then
    return public.save_event(e.title,e.memo,e.all_day,e.start_date,e.end_date,e.starts_at,e.ends_at);
  end if;

  if p_action in ('trash','request') and e.status='active' then
    perform from public.space_members where space_id=s and is_active for share;
    select complete into completed from public.event_completion where space_id=s and id=p_id;
    if p_action='trash' and completed then
      update public.events set status='trashed',trashed_by=actor,trashed_at=clock_timestamp()
        where id=p_id returning * into e;
      insert into public.event_trash_logs(space_id,event_id,event_version,trashed_by,trashed_at)
        values(s,p_id,e.version,actor,e.trashed_at);
      return p_id;
    elsif p_action='request' and not completed then
      insert into public.cancellation_requests(space_id,event_id,event_version,requested_by,reason)
        values(s,p_id,e.version,actor,nullif(btrim(p_reason),''));
      update public.events set status='cancellation_requested' where id=p_id;
      return p_id;
    end if;
  elsif p_action in ('approve','reject','withdraw') and e.status='cancellation_requested' then
    select * into r from public.cancellation_requests
      where space_id=s and event_id=p_id and event_version=expected and id=p_request and decision is null for update;
    if not found or (p_action='withdraw') <> (actor=r.requested_by) then
      raise exception 'unavailable';
    end if;
    update public.cancellation_requests set decision=p_action,decided_by=actor,decided_at=clock_timestamp()
      where id=r.id;
    update public.events set status=case when p_action='approve' then 'cancelled' else 'active' end
      where id=p_id;
    return p_id;
  end if;
  raise exception 'unavailable';
end $$;
revoke all on function public.event_action(uuid,integer,text,uuid,text) from public,anon,authenticated;
grant execute on function public.event_action(uuid,integer,text,uuid,text) to authenticated;

-- 기존 달력의 events는 활성 일정만 유지한다. 보관 상태와 요청 정보도 한 스냅샷에서 읽는다.
create or replace function public.calendar_data() returns jsonb language sql stable security invoker
set search_path = '' set timezone = 'UTC' as $$
  with entries as (
    select e.status,jsonb_build_object(
      'id',e.id,'spaceId',e.space_id,'version',e.version,'title',e.title,'memo',e.memo,'status',e.status,
      'createdAt',e.created_at,'createdBy',e.created_by,'updatedAt',e.updated_at,'updatedBy',e.updated_by,
      'trashedBy',e.trashed_by,'trashedAt',e.trashed_at,
      'request',case when r.id is not null then jsonb_build_object(
        'id',r.id,'requestedBy',r.requested_by,'reason',r.reason) end,
      'time',case when e.all_day then jsonb_build_object('allDay',true,'startDate',e.start_date,'endDate',e.end_date)
        else jsonb_build_object('allDay',false,'startsAt',to_char(e.starts_at,'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
        'endsAt',to_char(e.ends_at,'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')) end
    ) as item
    from public.events e left join public.cancellation_requests r
      on (r.space_id,r.event_id,r.event_version)=(e.space_id,e.id,e.version)
      and (r.decision is null or r.decision='approve')
  )
  select jsonb_build_object(
    'viewer',auth.uid(), 'spaceId',public.my_space(),
    'members',coalesce((select jsonb_agg(jsonb_build_object(
      'spaceId',space_id,'userId',user_id,'isActive',is_active) order by slot)
      from public.space_members where is_active),'[]'),
    'events',coalesce((select jsonb_agg(item) from entries where status='active'),'[]'),
    'archive',coalesce((select jsonb_agg(item) from entries where status<>'active'),'[]'),
    'confirmations',coalesce((select jsonb_agg(jsonb_build_object(
      'eventId',c.event_id,'eventVersion',c.event_version,'userId',c.user_id,'confirmedAt',c.confirmed_at))
      from public.event_confirmations c join public.events e
        on (c.space_id,c.event_id,c.event_version)=(e.space_id,e.id,e.version)
      where e.status<>'cancelled'),'[]')
  )
$$;
commit;
