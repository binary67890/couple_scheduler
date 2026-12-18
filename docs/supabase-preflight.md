# 신규 couple-scheduler 적용 전 읽기 전용 점검

Dashboard에서 프로젝트 이름과 Project URL이 로컬 설정과 일치하는지, 백업·복구 가능 여부와 기존 마이그레이션 이력을 확인한다. Authentication에서 이메일 로그인을 켜고 공개 가입과 익명 로그인을 끈 상태여야 한다. 기존 데이터나 예상하지 못한 구조가 있으면 삭제하거나 덮어쓰지 않고 중단한다.

SQL Editor → New query에서 아래 조회만 먼저 실행한다. 계정이나 저장 파일의 내용은 출력하지 않는다.

```sql
select current_setting('server_version_num')::int >= 150000 as version_ok,
  exists (select 1 from auth.users) as has_users,
  exists (select 1 from storage.objects) as has_files,
  exists (select 1 from storage.buckets) as has_buckets,
  exists (select 1 from pg_class where relnamespace='public'::regnamespace
          and relkind in ('r','p','f','v','m','S')) as has_public_relations,
  exists (select 1 from pg_proc where pronamespace='public'::regnamespace) as has_public_functions,
  exists (select 1 from pg_type where typnamespace='public'::regnamespace
          and typtype in ('e','d','c','r')) as has_public_types;

select nspname from pg_namespace
where nspname not like 'pg_%' and nspname <> 'information_schema'
order by nspname;
```

원칙적으로 첫 결과에서 version_ok만 true이고 나머지는 모두 false여야 한다. 요청서 #31에서 승인한 아래 예외만 허용한다. 두 번째 결과에서 Supabase 기본 스키마 외의 구조나 기존 사용자 스키마가 있으면 중단한다. 결과가 불명확하거나 조회에 실패한 경우에도 진행하지 않는다.

점검을 통과한 경우에만 [적용 안내](supabase.md)의 3단계에 따라 새 쿼리에서 기본 구조와 휴지통·취소 마이그레이션을 각각 순서대로 한 번씩 실행한다. 4단계의 RLS 확인을 마친 뒤 가상 계정을 준비한다. 가상 계정은 점검 전에 만들지 않는다. 비밀번호와 키를 채팅에 공유하지 않는다.

## 요청서 #31 · 최초 적용 시 허용한 단일 예외

이 프로젝트에서 `has_public_functions=true`인 유일한 이유가 기존 `public.rls_auto_enable()`인 경우만 허용했다. 함수명만으로 예외를 허용하지 않는다. 적용 완료 후 이 검사를 재실행해도 기존 앱 테이블과 함수는 예외 대상이 아니다.

- [Supabase 이벤트 트리거 공식 예시](https://supabase.com/docs/guides/database/postgres/event-triggers)와 실제 정의를 대조했다. 함수와 `ensure_rls` 트리거 모두 소유자는 `postgres`다. 생성 경로 자체는 확인하지 않았다.
- 함수는 인자 없는 `SECURITY DEFINER`로 반환형이 `event_trigger`이고 검색 경로가 `pg_catalog`로 고정돼 있다. `ddl_command_end`에서 CREATE TABLE, CREATE TABLE AS, SELECT INTO에만 반응한다. public의 새 테이블과 파티션 테이블에 한해 객체 OID로 이름을 조회하고 스키마와 테이블 이름을 각각 %I로 인용해 RLS를 켠다.
- 기본 ACL에 따라 anon과 authenticated의 EXECUTE 판정은 true다. 이벤트 트리거 전용 함수라 일반 SQL 함수처럼 직접 호출할 수 없고 두 역할의 public CREATE 권한은 모두 false다. 사용자 데이터 조회, 권한 부여, RLS 해제 동작은 없었다.
- 예외 처리에서 실패를 로그에만 남기므로 마이그레이션이 별도로 RLS를 활성화하고 적용 후 각 테이블을 재검사했다. 기존 함수와 트리거는 변경하지 않았다. [검증 결과](test-plan.md#request-31)를 참고한다.
