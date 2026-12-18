# 요청서 #27 · 가상 계정용 Supabase 준비

**요청서 #31에서 couple-scheduler에 적용 완료. 같은 SQL을 다시 실행하지 않는다.** 로컬 파일 `20261218000100_couple.sql`을 MCP로 적용한 원격 이력은 `20261218011004_couple`이다. 다음 CLI 동기화 전에 버전 차이를 대조하고 중복 적용을 피한다. [검증 결과](test-plan.md#request-31)를 참고한다.

**요청서 #33 적용 완료.** 후속 파일 `20261218020000_event_lifecycle.sql`의 MCP 원격 이력은 `20261218012800_event_lifecycle`이다. 이미 적용된 두 파일을 다시 실행하지 않는다.

아래 순서는 빈 프로젝트의 최초 적용에만 해당한다. [신규 DB 사전 점검](supabase-preflight.md)을 통과한 경우에만 진행한다. 기존 프로젝트의 데이터를 교체하거나 공개 배포하지 않는다.

## 로컬 검증

- 저장소 루트에서 `bash tests/database.test.sh`를 실행한다. Docker로 외부 네트워크를 차단한 PostgreSQL 17 컨테이너를 만들고 종료 시 제거한다. 최초 실행에는 이미지 다운로드가 필요하다.
- 스크립트는 최소한의 `auth.users`, `auth.uid()`, `anon`, `authenticated`를 가상으로 구성한다. 빈 DB에는 마이그레이션 두 개를 파일명 순서로 한 번씩 적용한다. 테스트 스크립트의 역할·가상 사용자·검사 함수는 원격에 적용하지 않는다.
- `node tests/calendar.test.mjs`, `npm run lint`, `npm run build`로 달력 회귀와 정적 검사를 실행한다.

## 승인 후 원격 적용 순서

1. 대상이 가상 계정 전용 Supabase 프로젝트인지 확인한다. PostgreSQL 15 이상이 필요하다. 기존 백업과 복구 가능 여부, 같은 이름의 테이블·뷰·함수·정책 유무를 확인한다. 중복 객체가 있으면 삭제하지 말고 적용을 중단한다.
2. Supabase Dashboard의 Authentication 설정에서 이메일과 비밀번호 로그인을 사용하고 공개 가입과 익명 로그인을 허용하지 않는다. 가상 계정은 DB 적용과 RLS 확인 후 관리자 화면에서 두 쌍을 준비한다. 실제 이메일·비밀번호·관리 키를 저장소에 넣지 않는다.
3. 빈 프로젝트에서는 [기본 구조](../supabase/migrations/20261218000100_couple.sql)와 [휴지통·취소](../supabase/migrations/20261218020000_event_lifecycle.sql)를 순서대로 각각 새 SQL Editor 쿼리에서 한 번 실행한다. 각 파일은 하나의 트랜잭션이다. 오류 발생 시 적용을 멈추고 필요하면 같은 세션에서 `rollback;` 후 원인을 확인한다. 성공한 파일을 반복 실행하지 않는다.
4. 다음 조회에서 테이블 9개 모두 RLS가 켜졌는지 확인한다. 관리자 SQL Editor 조회만으로 사용자 접근 차단을 판정하지 않는다.

```sql
select tablename, rowsecurity from pg_tables
where schemaname = 'public' and tablename in
  ('profiles','couple_spaces','space_members','invitations',
   'events','event_confirmations','event_audit_logs','cancellation_requests','event_trash_logs');
```

5. 프로젝트 루트의 `.env.local`에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`만 연결 정보로 설정하고 `npm run dev`를 실행한다. 클라이언트에는 공개용 키만 사용한다.
6. 별도 브라우저 프로필에서 A와 B가 로그인한다. A만 공간을 생성한다. B는 연결 화면의 테스트 계정 ID를 A에게 전달한다. A가 B의 ID와 만료 시각을 입력하고 생성한 링크를 B에게만 전달한다. B는 링크에서 공간 ID를 A와 대조하고 수락한다. 거절하면 연결되지 않는다. 두 번째 쌍도 독립적으로 진행한다.
7. 대상이 아닌 계정의 링크 열람·수락 거부, 재사용과 만료 거부, 로그아웃 후 보호 URL 직접 접근을 확인한다. 별도 가상 일정으로 T-33~T-42를 검증한다. 원격 검증과 운영 정책 확정 전 실제 개인정보를 입력하지 않는다.

## 권한과 데이터 흐름

- `AuthProvider`가 Supabase 세션 변경을 구독한다. 계정이 바뀌면 React의 `key`가 바뀌어 이전 공간과 화면 상태를 제거한다. `ProtectedRoute`는 로그인과 연결을 안내한다. 실제 접근 제한은 DB의 RLS와 쓰기 함수가 담당한다.
- `create_space`, `issue_invite`, `respond_invite`는 세션의 사용자 ID를 사용한다. 초대는 발급자가 지정한 시각까지 유효하다. 링크의 임의 토큰은 URL 조각에 넣고 DB에 해시만 저장한다. 초대를 직접 조회할 수 없다. 미리보기는 참여를 확정하지 않는다.
- 활성 구성원 슬롯은 1과 2만 허용하며 직급이나 우선순위가 없다. 사용자당 활성 공간 한 개를 고유 인덱스로 보장한다.
- `calendar_data`는 호출자 권한으로 활성 일정과 현재 버전 확인을 한 번에 읽는다. `event_completion`은 두 활성 구성원의 확인을 계산한다. `save_event`는 실제 변경에만 버전을 올리고 작성·수정 기록을 남긴다. `set_confirmation`은 본인 확인만 변경한다. 수정과 확인은 같은 일정 행에 잠금을 건다.
- `restore_event`는 기존 확인을 유지한다. ADR-004 A안에서 `event_action`이 휴지통 이동 직전 공동 완료와 활성 상태를 잠금 안에서 확인하고 `event_trash_logs`에 실행자와 시각을 남긴다. 직접 상태 변경은 차단한다.
- 취소 요청은 `cancellation_requests`에 기록한다. 응답 시 일정 버전과 요청 ID를 모두 검증한다. 철회·거절은 확인을 보존하고 동의 후에는 완료 판정에서 제외한다. 복사는 원본을 유지하고 새 ID와 버전 1로 시작한다. `calendar_data`의 archive에는 요청 중·취소·휴지통 일정이 들어간다.
- 요청서 #32의 `EventForm`은 서울 시간으로 작성한 값을 검증하고 `useEventMutation`을 통해 저장한다. 상세 화면은 본인의 확인만 변경하고 서버에서 다시 읽는다. 수정 화면은 처음 불러온 버전을 유지해 충돌 시 덮어쓰기를 막는다. `/records`는 활성 일정 중 현재 버전에서 두 사람 모두 확인한 항목만 표시한다.
- 빈 공간에는 예시 일정이 자동으로 들어가지 않는다. 시제품은 공간 전체의 일정과 보관 상태를 읽으므로 대량 데이터 성능은 별도 검증이 필요하다.
