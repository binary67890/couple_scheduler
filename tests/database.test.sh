#!/usr/bin/env bash
# 격리된 일회용 DB만 사용한다. 원격 연결 문자열을 받지 않는다.
set -euo pipefail
cd "$(dirname "$0")/.."
db=$(docker run --rm -d --network none -e POSTGRES_HOST_AUTH_METHOD=trust postgres:17-alpine)
trap 'docker stop "$db" >/dev/null' EXIT
for i in {1..60}; do
  if docker exec "$db" pg_isready -h localhost -U postgres >/dev/null; then break; fi
  sleep 1
done
sql() { docker exec -i "$db" psql -qX "$@" -v ON_ERROR_STOP=1 -U postgres; }
sql >/dev/null <<'SQL'
create role anon;
create role authenticated;
create schema auth;
create table auth.users(id uuid primary key,email text unique,email_confirmed_at timestamptz,deleted_at timestamptz,is_sso_user boolean default false);
insert into auth.users(id,email,email_confirmed_at) select md5(i::text)::uuid,i||'@example.invalid',now() from generate_series(1,6) i;
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
grant usage on schema auth to authenticated,anon;
SQL
for migration in supabase/migrations/*.sql; do sql < "$migration"; done
sql >/dev/null <<'SQL'
create function public.check_denied(command text) returns void language plpgsql as $$
begin
  begin
    execute command;
  exception when insufficient_privilege or raise_exception or check_violation or unique_violation then return;
  end;
  raise exception 'unexpected success: %', command;
end $$;
select 1/(to_regprocedure('public.issue_invite(uuid,timestamptz)') is null)::int;
set role anon;
select check_denied($$select issue_invite('2@example.invalid')$$);
select check_denied('select * from events'),check_denied('select create_space()');
set role authenticated;
select set_config('request.jwt.claim.sub',md5('1'),false);
select create_space() as s \gset
select check_denied('select create_space()');
select check_denied('select email from auth.users');
select check_denied($$select issue_invite('invalid')$$);
select issue_invite('missing@example.invalid') as dummy \gset
select issue_invite('1@example.invalid') as self_token \gset
select 1/(:'dummy'::uuid <> :'self_token'::uuid)::int;
select issue_invite(' 2@EXAMPLE.INVALID ') as link \gset
select issue_invite('3@example.invalid') as extra \gset
select issue_invite('4@example.invalid') as expired \gset
select save_event('test',null,true,'2026-01-01','2026-01-02',null,null) as e \gset
select set_confirmation(:'e',1,true),set_confirmation(:'e',1,true);
select 1/(jsonb_array_length(calendar_data()->'events')=1)::int;
select check_denied('select * from invitations'),check_denied('delete from event_confirmations'),
  check_denied('update events set status=''trashed'''),check_denied('update space_members set is_active=false');
select check_denied($$select save_event(' ',null,true,'2026-01-01','2026-01-01',null,null)$$);
reset role;
select 1/(count(*)=3 and bool_and(expires_at-created_at=interval '24 hours'))::int from invitations;
update invitations set created_at=now()-interval '2 days', expires_at=now()-interval '1 day' where recipient=md5('4')::uuid;
set role authenticated;
select set_config('request.jwt.claim.sub',md5('4'),false);
select check_denied(format('select respond_invite(%L,true)',:'expired'));
select check_denied(format('select respond_invite(%L)',:'link'));
select check_denied(format('select respond_invite(%L,true)',:'link'));
select create_space();
select issue_invite('5@example.invalid') as reject \gset
select 1/(jsonb_array_length(calendar_data()->'events')=0)::int;
select 1/((select count(*)=0 from events) and (select count(*)=0 from event_completion)
 and (select count(*)=0 from event_confirmations) and (select count(*)=0 from event_audit_logs)
 and (select count(*)=1 from profiles) and (select count(*)=1 from space_members))::int;
select check_denied(format('select set_confirmation(%L,1,true)',:'e')),
 check_denied(format('select set_confirmation(%L,1,false)',:'e')),
 check_denied(format($$select save_event('changed',null,true,'2026-01-01','2026-01-02',null,null,%L,1)$$,:'e'));
-- 두 가상 공간 모두에 일정이 있는 상태에서 반대 방향의 격리도 확인한다.
begin;
select save_event('second',null,true,'2026-01-01','2026-01-01',null,null) as second_event \gset
select set_confirmation(:'second_event',1,true);
select 1/(jsonb_array_length(calendar_data()->'events')=1
 and calendar_data()->'events'->0->>'id'=:'second_event')::int;
select set_config('request.jwt.claim.sub',md5('1'),true);
select 1/((select count(*)=1 and bool_and(id=:'e') from events)
 and (select count(*)=1 and bool_and(id=:'e') from event_completion)
 and (select count(*)=1 and bool_and(event_id=:'e') from event_confirmations)
 and jsonb_array_length(calendar_data()->'events')=1
 and calendar_data()->'events'->0->>'id'=:'e')::int;
select check_denied(format('select set_confirmation(%L,1,true)',:'second_event')),
 check_denied(format($$select save_event('changed',null,true,'2026-01-01','2026-01-01',null,null,%L,1)$$,:'second_event'));
rollback;

select set_config('request.jwt.claim.sub',md5('5'),false);
select respond_invite(:'reject',false);
select check_denied(format('select respond_invite(%L,true)',:'reject'));
select set_config('request.jwt.claim.sub',md5('2'),false);
select check_denied(format('select respond_invite(%L)',:'dummy'));
select 1/(respond_invite(:'link')=:'s' and my_space() is null)::int;
select respond_invite(:'link',true);
select set_confirmation(:'e',1,true);
select save_event('test',null,true,'2026-01-01','2026-01-02',null,null,:'e',1);
select 1/((select count(*)=2 from event_confirmations) and (select complete from event_completion))::int;
select check_denied(format($$select event_action(%L,1,'request')$$,:'e'));
select event_action(:'e',1,'trash');
select 1/((select count(*)=1 from event_trash_logs) and jsonb_array_length(calendar_data()->'archive')=1)::int;
select check_denied(format('select set_confirmation(%L,1,false)',:'e'));
select set_config('request.jwt.claim.sub',md5('4'),false);
select check_denied(format('select restore_event(%L,1)',:'e'));
select set_config('request.jwt.claim.sub',md5('2'),false);
select restore_event(:'e',1);
select 1/(select complete from event_completion)::int;
select save_event('changed',null,true,'2026-01-01','2026-01-02',null,null,:'e',1);
select 1/(select version=2 and not complete from event_completion)::int;
select check_denied(format('select set_confirmation(%L,1,true)',:'e'));
select set_config('request.jwt.claim.sub',md5('3'),false);
select check_denied(format('select respond_invite(%L,true)',:'extra'));
reset role;
update space_members set is_active=false where user_id=md5('2')::uuid;
set role authenticated;
select set_config('request.jwt.claim.sub',md5('2'),false);
select check_denied(format('select respond_invite(%L,true)',:'link'));
select 1/(select count(*)=0 from events)::int;
SQL

# 같은 자리와 같은 버전에 두 요청이 경쟁할 때 한쪽만 성공해야 한다.
sql >/dev/null <<'SQL'
create table public.test_links as select null::integer as n, null::uuid as token where false;
grant select, insert on test_links to authenticated;
set role authenticated;
select set_config('request.jwt.claim.sub',md5('4'),false);
insert into test_links select i,issue_invite(i||'@example.invalid')
  from generate_series(5,6) i;
SQL
race() {
  local user=$1 action=$2
  sql >/dev/null <<SQL
set role authenticated;
select set_config('request.jwt.claim.sub',md5('$user'),false);
begin;
do \$\$
begin
  $action
  perform pg_sleep(0.3);
exception when raise_exception then
  if sqlerrm <> 'unavailable' then raise; end if;
end \$\$;
commit;
SQL
}
race 5 'perform respond_invite((select token from test_links where n=5),true);' &
first=$!
race 6 'perform respond_invite((select token from test_links where n=6),true);'
wait "$first"
edit() {
  race 1 "perform save_event('$1',null,true,'2026-01-01','2026-01-02',null,null,(select id from events),2);"
}
edit first &
first=$!
edit second
wait "$first"
sql >/dev/null <<'SQL'
select 1/((select count(*) from invitations where decision='accepted')=2)::int;
select 1/((select count(*) from space_members where is_active)=3)::int;
select 1/((select version from events)=3)::int;
select 1/((select count(*) from event_audit_logs)=3)::int;
SQL

# 앞 단계의 두 번째 공간에서 실제 요청자와 상대를 구한다.
partner=$(sql -At <<'SQL'
select n from generate_series(5,6) n join space_members m on m.user_id=md5(n::text)::uuid;
SQL
)
sql >/dev/null <<'SQL'
set role authenticated;
select set_config('request.jwt.claim.sub',md5('4'),false);
select save_event('copy',null,true,'2026-01-01','2026-01-02',null,null) as e \gset
select set_confirmation(:'e',1,true);
select check_denied(format($$select event_action(%L,1,'trash')$$,:'e'));
select event_action(:'e',1,'request',null,'test');
select id as old_id from cancellation_requests where decision is null \gset
select check_denied(format($$select event_action(%L,1,'approve',%L)$$,:'e',:'old_id'));
select check_denied(format('select set_confirmation(%L,1,false)',:'e'));
select check_denied(format($$select save_event('changed',null,true,'2026-01-01','2026-01-02',null,null,%L,1)$$,:'e'));
select event_action(:'e',1,'withdraw',:'old_id');
select event_action(:'e',1,'request');
select id as req from cancellation_requests where decision is null \gset
select set_config('request.jwt.claim.sub',md5('1'),false);
select 1/((select count(*)=0 from cancellation_requests) and jsonb_array_length(calendar_data()->'archive')=0)::int;
select check_denied(format($$select event_action(%L,1,'approve',%L)$$,:'e',:'req'));
select set_config('request.jwt.claim.sub',md5('4'),false);
select set_config('request.jwt.claim.sub',(select user_id::text from space_members where slot=2),false);
select check_denied(format($$select event_action(%L,1,'approve',%L)$$,:'e',:'old_id'));
select check_denied(format($$select event_action(%L,1,'withdraw',%L)$$,:'e',:'req'));
select event_action(:'e',1,'reject',:'req');
select 1/((select count(*)=1 from event_confirmations) and (select status='active' from events))::int;
select event_action(:'e',1,'request');
select id as last_req from cancellation_requests where decision is null \gset
select set_config('request.jwt.claim.sub',md5('4'),false);
select event_action(:'e',1,'approve',:'last_req');
select check_denied(format($$select event_action(%L,1,'trash')$$,:'e'));
select event_action(:'e',1,'copy') as clone \gset
select 1/((select status='active' and version=1 from events where id=:'clone')
  and jsonb_array_length(calendar_data()->'confirmations')=0 and (select status='cancelled' from events where id=:'e'))::int;
select set_confirmation(:'clone',1,true);
select set_config('request.jwt.claim.sub',md5('4'),false);
select set_config('request.jwt.claim.sub',(select user_id::text from space_members where slot=2),false);
select set_confirmation(:'clone',1,true);
SQL
race 4 "perform event_action((select id from events where status='active'),1,'trash');" &
first=$!
race "$partner" "perform set_confirmation((select id from events where status<>'cancelled'),1,false);"
wait "$first"
sql >/dev/null <<'SQL'
set role authenticated;
select set_config('request.jwt.claim.sub',md5('4'),false);
select 1/((select (e.status='trashed' and c.complete) or (e.status='active' and not c.complete)
 from events e join event_completion c using(id) where status<>'cancelled'))::int;
SQL
# 별도 승인용 수동 절차도 가상 DB에서만 실행한다.
{
  cat <<'SQL'
insert into auth.users(id,email,email_confirmed_at)
  select md5(i::text)::uuid,i||'@example.invalid',now() from generate_series(7,8) i;
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub',md5('7'),true);
select create_space() as kept \gset
select issue_invite('8@example.invalid') as join_link \gset
select set_config('request.jwt.claim.sub',md5('8'),true);
select create_space() as empty_id \gset
select check_denied(format('select respond_invite(%L,true)',:'join_link'));
reset role;
select set_config('trial.member_id',md5('8'),true),set_config('trial.empty_space',:'empty_id',true);
SQL
  cat supabase/manual/release_empty_space.sql
  cat <<'SQL'
select 1/(count(*)=1)::int from space_members where space_id=:'empty_id' and not is_active;
set local role authenticated;
select 1/(my_space() is null)::int;
select respond_invite(:'join_link',true);
select 1/(my_space()=:'kept')::int;
commit;
SQL
} | sql >/dev/null
echo 'Database checks passed'
