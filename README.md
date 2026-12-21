# 우리약속

> 함께 약속하고, 함께 실천하고, 함께 기억하는 우리

우리약속은 부부가 함께 약속하고 실천하며, 함께 살아온 시간을 기억하고 서로에게 감사하도록 돕는 서비스이다. 따뜻한 정원(Warm Garden)의 디자인 가치는 따뜻함, 동등함, 편안함이다.

## 현재 구현 상태

[사전평가 16개 항목 대조표와 배포 화면 증거](docs/review-42.md)

[GitHub 저장소](https://github.com/binary67890/couple_scheduler) · [코디세이 미션 점검표](docs/mission-plan.md#mission-review) · [검증 이력](docs/test-plan.md#verification-34)

코디세이 본 과정 2차 미션용 React SPA다. React 19, TypeScript, Vite, React Router, CSS와 Supabase Auth·PostgreSQL·RLS를 사용한다. 핵심 기능과 보너스 3개를 구현했다. Vercel 배포 환경에서 핵심 흐름을 검증했다. 실제 스마트폰 두 대의 통합 검증은 미완료다.

| 요청서 | 변경 사항과 검증 범위 |
|---|---|
| #26~27 | 공개용 키로 Supabase 클라이언트를 구성했다. 로그인·로그아웃, 보호 경로, 공간 생성과 대상 지정 초대를 연결하고 로컬 PostgreSQL에서 권한을 검사했다. |
| #28~31 | 공개 가입과 기존 DB 구조를 점검하고 프로젝트 전용 MCP를 연결했다. 기존 RLS 자동 활성화 트리거를 유지한 채 첫 마이그레이션을 적용하고 가상 계정 7개로 원격 API를 검증했다. |
| #32 | 등록·수정 폼, 두 사람의 완료 확인과 기록을 연결했다. 로컬 브라우저에서 입력 오류, 중복 제출, 오프라인 저장 실패와 수정 충돌을 확인했다. |
| #33 | 공동 완료 후 휴지통 이동과 복원, 미완료 약속의 취소 합의와 복사를 구현했다. 후속 마이그레이션 적용 후 원격 3개 공간의 접근 차단과 경쟁 요청을 검증하고 테스트 데이터를 정리했다. |

`/events`의 주간·월간·분기·연간 보기는 같은 원본을 사용한다. 여러 날 일정은 해당 날짜마다 표시하며 기간 집계에는 한 번만 포함한다. 상세에서 돌아오면 보기와 조회 기간, 선택일을 URL에서 복원한다. 이전 달력과 화면 검증 결과는 [검수 계획 6~9장](docs/test-plan.md)에 있다.

## 외부 배포

[우리약속 배포 사이트](https://couple-scheduler-neon.vercel.app/) · 가상 계정 전용 시제품으로 공개 회원가입은 차단되어 있다.

가상 계정 4개로 두 부부 공간을 연결하고 일정 등록·조회·수정, 공동 완료, 취소 합의, 휴지통 이동과 복원을 확인했다. 비로그인 접근과 다른 공간의 조회·변경은 차단됐다. [검수 계획 17장](docs/test-plan.md)과 [미션 점검표](docs/mission-plan.md)에 검증 범위와 남은 항목을 기록했다.

[Vercel 배포 안내](docs/vercel.md)에서 GitHub 연결, 빌드 설정, Supabase 환경변수와 인증 URL을 확인한다. 루트의 `vercel.json`은 직접 URL로 접속해도 React Router가 경로를 처리하도록 한다.

### 배포 화면 검증 자료 · 사전평가 #5

[운영 홈 캡처](docs/screenshots/10-production-home.png)와 [일정 상세 캡처](docs/screenshots/09-production-event-detail.png)에서 배포 주소 `couple-scheduler-neon.vercel.app`을 확인할 수 있다. 개인 북마크와 일정 식별자를 가렸다.

| 확인할 내용 | 2026년 12월 21일 테스트 화면 |
|---|---|
| 등록 입력과 조회 | [등록 폼](docs/screenshots/01-mobile-event-form.jpg) · [선택일 목록](docs/screenshots/03-desktop-event-list.png) · [상세](docs/screenshots/02-mobile-event-detail.jpg) |
| 수정 내용 비교 | [PC 수정 폼](docs/screenshots/04-desktop-edit-form.png) · [모바일 상세](docs/screenshots/05-mobile-updated-detail.jpg) |
| 휴지통과 공동 완료 | [이동 결과](docs/screenshots/06-mobile-trash.jpg) · [빈 휴지통](docs/screenshots/07-mobile-empty-trash.jpg) · [공동 완료 상세](docs/screenshots/08-desktop-completed-detail.png) |

사진은 복원 전후로 볼 수 있는 상태를 보여 준다. 같은 일정의 복원 동작은 [검증 근거와 한계](docs/review-42.md#evidence-45)에서 이전 배포 검수와 격리 DB 테스트를 구분해 설명한다.

## 로컬 실행

저장소를 복제한 뒤 `package.json`과 `package-lock.json`이 있는 루트에서 Node.js와 npm을 사용한다. `.env.example`을 `.env.local`로 복사하고 가상 테스트 프로젝트의 URL과 Publishable Key를 입력한다. 기존 로컬 파일은 덮어쓰지 않는다. `VITE_SUPABASE_URL`과 `VITE_SUPABASE_PUBLISHABLE_KEY`만 연결에 사용한다. [DB 준비 안내](docs/supabase.md)에서 적용 이력을 먼저 확인한다. 기존 프로젝트의 적용 이력은 검수 계획 12·14·19장을 참고한다.

```sh
npm ci
npm run dev
```

`npm ci`는 잠금 파일에 기록된 버전으로 의존성을 다시 설치한다. 터미널에 표시되는 로컬 주소를 연다. 검증에 사용한 Node.js 버전은 26이다.

사전 등록한 가상 계정 두 개를 별도 브라우저 프로필로 연결해 확인한다. 달력에서 날짜를 선택하고 **우리 일정 만들기**를 누른다. 상세에서 각자 **나는 함께 마쳤어요**를 누르면 **함께한 약속**에 표시된다. 같은 내용을 저장하면 기존 확인이 유지된다. 다른 계정의 변경은 화면을 다시 열거나 창으로 돌아올 때 조회한다.

공동 완료된 약속은 상세에서 **휴지통으로 이동**을 선택하고 안내를 확인한다. 어느 쪽이든 휴지통에서 복원할 수 있다. 자동 영구 삭제는 없다.

아직 함께 마치지 않은 약속은 상세에서 취소를 요청한다. **우리 일정**의 취소 요청 목록에서 요청자는 철회하고 상대방은 동의하거나 거절할 수 있다. 동의한 약속은 **함께한 약속 → 취소된 약속**에서 새 일정으로 복사할 수 있다.

## 검사 실행

```sh
npm run lint
./node_modules/.bin/tsc -b --force
npm run build
node tests/calendar.test.mjs
node tests/eventForm.test.mjs
node tests/lifecycle.test.mjs
bash tests/database.test.sh
```

마지막 명령은 Docker가 필요하다. 일회용 PostgreSQL 17에서 가상 인증 역할로 세 마이그레이션을 검사하고 컨테이너를 정리한다. 원격 프로젝트에는 연결하지 않는다.

## 현재 구조

| 경로 | 역할 |
| --- | --- |
| `src/main.tsx`, `src/App.tsx` | 앱 시작 및 라우팅 |
| `src/components/`, `src/pages/` | 공통 레이아웃과 메뉴, 페이지별 화면 |
| `src/features/`, `src/lib/` | 인증 상태, 일정 규칙, 날짜 계산과 Supabase 클라이언트 |
| `src/hooks/` | 일정 조회와 변경 요청, 진행·실패 상태 관리 |
| `supabase/migrations/`, `tests/` | DB 스키마·권한 및 회귀 검사 |
| `src/index.css`, `src/App.css` | 공통 스타일과 화면 배치 |
| `docs/` | 기획, 결정, 디자인, 개발 및 검수 계획 |

## 경로와 화면

[App.tsx](src/App.tsx)의 모든 페이지는 AppLayout과 Navigation을 공유한다. 아래는 #41을 포함한 로컬 코드 기준이다. 배포본의 이전 검증은 [검수 계획 17장](docs/test-plan.md)에 있다.

| 경로 | 페이지 | 역할과 접근 조건 |
|---|---|---|
| `/` | HomePage | 공개 홈 |
| `/login` | LoginPage | 이메일 로그인 후 요청한 보호 경로로 복귀 |
| `/connect` | ConnectPage / InvitePage | 일반 연결은 로그인 필요. 초대 링크는 로그인 전 안내를 제공하고 본인이 수락을 선택하면 인증 후 서버에서 대상자를 검사 |
| `/events` | EventsPage | 공간 구성원의 네 가지 달력과 선택일 목록 |
| `/events/new` | EventCreatePage | 선택한 날짜로 등록 폼 열기 |
| `/events/:id` | EventDetailPage | 주소의 id로 일정과 완료 상태 조회 |
| `/events/:id/edit` | EventEditPage | 활성 일정의 최초 버전을 기준으로 수정 |
| `/records` | RecordsPage | 공동 완료와 취소 기록을 구분 |
| `/trash` | TrashPage | 휴지통 목록 조회와 복원 |
| `*` | NotFoundPage | 등록되지 않은 주소 안내 |

## Props로 재사용하는 컴포넌트 11개

[컴포넌트 폴더](src/components)에서 같은 화면 규칙을 여러 곳에 적용한다.

| 컴포넌트 | 대표 props와 역할 | 사용처 두 곳 |
|---|---|---|
| CalendarDayButton | date, selected, onSelect로 날짜 표시와 선택 | WeekCalendar, MonthCalendar |
| EventList | items, emptyMessage로 목록 또는 빈 안내 표시 | EventsPage, RecordsPage |
| EventCard | event, detailSearch로 요약과 상세 링크 구성 | EventList, TrashPage |
| EventForm | original 유무로 등록과 수정 구분 | EventCreatePage, EventEditPage |
| EventDateTime | time으로 종일·시간 일정 표시 | EventCard, EventDetailPage |
| EventState | event, memberNames로 취소·휴지통 상태 표시 | EventCard, EventDetailPage |
| EventConfirmations | completion, memberNames로 각자의 확인 표시 | EventCard, EventDetailPage |
| EventLoadState | status로 일정 조회 대기와 실패 구분 | EventsPage, RecordsPage |
| Loading | message를 상태 영역에 표시 | ProtectedRoute, EventLoadState |
| ErrorState | message, onRetry, retryLabel로 오류와 후속 동작 제공 | EventLoadState, EventActions |
| EmptyState | message로 빈 결과 안내 | EventList, TrashPage |

## React 동작을 코드로 따라가기

### 훅의 책임과 실행 시점

- [useCalendarData](src/hooks/useCalendarData.ts)는 목록·상세·수정·기록·휴지통의 공통 조회를 맡는다. 각 페이지가 따로 요청하면 사용자와 공간을 확인하거나 늦게 온 응답을 무시하는 처리가 빠질 수 있다. 훅이 한곳에서 검사하고 페이지는 필요한 목록을 고른다. 호출마다 상태는 독립적이다.
- [useEventMutation](src/hooks/useEventMutation.ts)은 사용자가 제출할 때만 저장·확인·휴지통 이동 등의 RPC를 호출한다. 중복 요청 잠금과 오프라인·충돌 오류 처리를 공유한다. 조회 재시도와 저장을 분리해 재조회가 쓰기 요청을 반복하지 않도록 했다.
- 조회의 `useEffect`는 첫 화면이 DOM에 반영된 뒤 실행된다. 이후 `[viewer, spaceId, refreshOnFocus, revision]` 중 하나가 바뀌면 기존 요청과 포커스 구독을 정리하고 다시 실행한다. 각각 계정, 공간, 창 복귀 시 재조회 여부, 수동 갱신 번호다. 같은 조건에서 입력만 바꾸면 재실행되지 않는다.
- 창 복귀는 등록된 함수가 직접 재조회한다. 수정 페이지는 최초 버전과 입력을 지키려고 이 옵션을 끈다. 화면을 떠나면 요청을 중단하고, 같은 화면에서 겹친 요청은 마지막 응답만 반영한다.

### 입력과 제출

[EventForm](src/components/EventForm.tsx)의 **props**인 `original`은 부모가 전달한 원본이다. **state**인 `draft`는 사용자가 편집하는 값이고 `attempted`는 제출을 시도했는지 기억한다. 입력의 value와 checked를 state에 연결하고 onChange에서 새 값을 저장한다. 원본은 그대로 두므로 충돌 시 입력과 원래 버전을 보존할 수 있다.

[validateDraft](src/features/events/eventForm.ts)는 앞뒤 공백을 제외한 제목 1~100자, 메모 최대 2,000자, 날짜 순서를 검사한다. 종일은 같은 날 끝나도 되고 시간 일정은 종료가 시작보다 늦어야 한다. 처음 제출하면 잘못된 필드에 오류를 연결하고 첫 오류로 포커스를 옮긴다. 유효하지 않으면 서버 호출을 생략한다. 제출 중에는 aria-busy와 disabled를 적용하고 훅의 pending으로 연속 제출을 막는다. 실패 시 입력을 유지하고 성공하면 반환된 id의 상세로 이동한다.

### 라우팅부터 재렌더링까지

1. 카드의 상세 링크를 누르면 React Router가 `/events/:id`를 [EventDetailPage](src/pages/EventDetailPage.tsx)에 연결한다.
2. 페이지는 조회 중 Loading을 표시한다. 응답이 오면 useParams로 읽은 id에 맞는 일정과 [EventActions](src/components/EventActions.tsx)를 렌더링한다.
3. ‘나는 함께 마쳤어요’를 누르면 submit이 busy를 켜고 현재 버전과 확인 여부를 set_confirmation에 전달한다. 서버는 로그인한 본인의 확인만 처리한다.
4. 성공하면 refresh가 revision을 올려 다시 조회한다. 새 데이터로 화면이 갱신되면 내 버튼은 ‘내 완료 확인 취소’로 바뀐다. 두 번째 확인이라면 휴지통 이동도 가능해진다.

| 다른 상태 변화 | 다시 그려지는 부분 |
|---|---|
| 달력 날짜 클릭 → onSelect → setParams | URL의 선택 날짜가 달라지고 선택일 목록과 건수가 바뀐다. |
| 조회 시작 → 실패 → 다시 시도 | loading은 Loading, error는 ErrorState를 표시한다. 재시도하면 새 조회를 시작한다. |
| 조회 성공 → 활성 일정 0건 또는 1건 이상 | empty는 EmptyState, success는 일정 목록을 표시한다. 휴지통과 기록은 각 목록 길이로 판단한다. |
| 취소 요청 접수 | 요청자에게 철회, 상대방에게 동의와 거절을 보여 준다. |

### Supabase와 삭제 정책

공동 일정은 로그인한 사람과 소속 공간을 함께 검사해야 한다. Supabase를 선택한 이유는 Auth의 사용자 식별자를 PostgreSQL의 RLS와 함수에서 사용하고, 두 사람이 동시에 바꾸는 일정도 한 트랜잭션에서 검사할 수 있기 때문이다.

[클라이언트](src/lib/supabase.ts)에 공개 설정을 연결하고 로그인 세션으로 활성 공간을 조회한다. calendar_data로 읽고 save_event로 등록·수정한다. 실제 검증에서 한 사람이 완료를 취소하는 순간 상대방이 휴지통으로 옮기면 먼저 본 화면의 조건이 달라졌다. [DB 함수](supabase/migrations/20261218020000_event_lifecycle.sql)가 같은 일정 행을 잠그고 조건을 다시 검사해 한 요청만 성공했다. [검수 계획 14장](docs/test-plan.md)에 동시 요청 결과가 있다.

**Soft Delete**는 현재 버전에 두 사람이 확인한 활성 일정을 event_action의 trash로 처리해 상태를 trashed로 바꾼다. 활성 목록과 완료 기록에서 빠지며 두 사람 모두 restore_event로 기존 확인을 유지한 채 복원할 수 있다. 영구 삭제와 자동 삭제는 없다. 과제에서 이 방식을 인정하는지는 평가자 확인이 남았다.

### 보너스 과제

| 항목 | 구현 근거와 효과 |
|---|---|
| Context | [AuthProvider](src/features/auth/AuthProvider.tsx)가 세션과 공간을 공유한다. 사용자 ID가 바뀌면 SpaceProvider를 다시 만들어 이전 조회 상태를 분리한다. |
| Memoization | [EventsPage](src/pages/EventsPage.tsx)의 useMemo는 data와 selectedDate가 같을 때 선택일 집계 결과를 재사용한다. 기간만 이동할 때의 중복 계산을 줄인다. |
| Auth | [LoginPage](src/pages/LoginPage.tsx)의 비밀번호 인증과 [ProtectedRoute](src/components/ProtectedRoute.tsx)의 세션·공간 분기를 사용한다. 서버의 RLS와 RPC가 실제 조회·변경 권한을 검증한다. |

## 핵심 규칙과 남은 작업

1. 서버는 로그인한 사용자의 활성 공간과 일정 버전을 검사한다. 이전 버전으로 제출한 수정은 거부하고 화면에 입력값을 유지한다.
2. 두 사람에게 동등한 권한을 부여하고 각자 자신의 완료만 확인한다. 실제 변경 시 버전을 올려 확인을 초기화하고 동일 내용은 유지한다. 현재 버전에서 둘 다 확인한 활성 일정만 휴지통으로 옮길 수 있다. 복원 시 확인을 유지한다. 상대방의 별도 동의는 필요하지 않다(ADR-004 A안).
3. 평가자용 가상 계정과 접속 방법을 준비하고 배포 URL을 제출한다. 휴지통 방식의 삭제가 과제 기준에 부합하는지는 평가자 확인이 필요하다.
4. 전체 변경 이력, PWA, 운영 준비 및 전체 검수는 미션과 구분한다. 실제 사용은 별도 승인을 받는다.

## 이용 범위와 개인정보 보호

각 가정의 사생활과 독립성을 우선한다. 감시, 평가, 개인별 실적 비교, 순위, 경쟁을 배제한다. 친분이나 공동체 지위에 따른 특별 열람 권한은 없다. 개발자 일반 계정도 본인 공간만 사용한다. 최고 관리자의 기술적 접근 가능성과 별개로 개발자·운영자의 일상적 열람은 금지한다.

개발과 미션에는 가상 데이터만 사용한다. 실제 이름, 소속 교회, 연락처, 일정과 비밀 키를 저장소에 기록하지 않는다. 개인정보 처리와 운영 정책을 확정하고 검증한 뒤 개발자 부부가 먼저 사용한다. 이후 자발적으로 참여하는 총 세 쌍까지 시범 운영한다. 일반 공개는 미결정이다.

## 기준 문서

- [개발 협업 지침](AGENTS.md)
- [서비스 기획서 v1.1](docs/planning.md)
- [주요 의사결정](docs/Decisions.md)
- [디자인 가이드 v1.1](docs/our-style.md)
- [80시간 미션 계획](docs/mission-plan.md)
- [검수 계획 T-01~T-50](docs/test-plan.md)
