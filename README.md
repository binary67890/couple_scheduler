# 우리약속

**운영 사이트** [https://couple-scheduler-neon.vercel.app/](https://couple-scheduler-neon.vercel.app/) · 사전 등록한 가상 계정으로 사용하는 미션 시제품이다. 공개 회원가입은 꺼져 있다.

[CRUD 증빙 10장](#crud-증빙) · [FAIL 9개 항목별 근거](#사전평가-대조표) · [핵심 개념과 코드 18개](#과제-목표-달성-및-핵심-구현-설명) · [개발 성찰](#개발-과정에서의-성찰-및-향후-발전-방향)

> 함께 약속하고, 함께 실천하고, 함께 기억하는 우리

우리약속은 부부가 함께 약속하고 실천하며, 함께 살아온 시간을 기억하고 서로에게 감사하도록 돕는 서비스이다. 따뜻한 정원(Warm Garden)의 디자인 가치는 따뜻함, 동등함, 편안함이다.

## CRUD 증빙

2026년 12월 21일에 제공된 테스트 화면이다. [10 운영 홈](docs/screenshots/10-production-home.png)과 [09 운영 일정 상세](docs/screenshots/09-production-event-detail.png)의 주소창에서 배포 도메인을 확인할 수 있다. 개인 북마크와 일정 식별자는 가렸다.

| 동작 | 증빙 이미지 | 화면에서 확인할 내용 |
|---|---|---|
| C · 등록 | [01 모바일 등록 폼](docs/screenshots/01-mobile-event-form.jpg) | 제목·시작과 종료 시각·메모 입력 및 일정 저장 버튼 |
| R · 조회 | [02 모바일 상세](docs/screenshots/02-mobile-event-detail.jpg) · [03 PC 목록](docs/screenshots/03-desktop-event-list.png) | 같은 제목과 시간, 두 사람의 확인 대기 상태 |
| U · 수정 | [04 PC 수정 폼](docs/screenshots/04-desktop-edit-form.png) · [05 모바일 상세](docs/screenshots/05-mobile-updated-detail.jpg) | 수정한 제목과 메모, 오후 8시 30분으로 바뀐 종료 시각 |
| D · 휴지통 이동 | [06 휴지통](docs/screenshots/06-mobile-trash.jpg) | 이동한 사람과 시각, 보관된 일정과 두 사람의 확인 완료 표시 |
| 복원 관련 상태 | [07 빈 휴지통](docs/screenshots/07-mobile-empty-trash.jpg) · [08 공동 완료 상세](docs/screenshots/08-desktop-completed-detail.png) | 빈 목록과 다시 휴지통으로 이동할 수 있는 공동 완료 일정 |

<details>
<summary>등록 · 조회 · 수정 · 휴지통 화면 미리 보기</summary>

<img src="docs/screenshots/01-mobile-event-form.jpg" width="22%" alt="등록 폼과 일정 저장 버튼"> <img src="docs/screenshots/02-mobile-event-detail.jpg" width="22%" alt="수정 전 일정 상세"> <img src="docs/screenshots/05-mobile-updated-detail.jpg" width="22%" alt="수정한 제목과 종료 시각"> <img src="docs/screenshots/06-mobile-trash.jpg" width="22%" alt="휴지통에 보관된 공동 완료 일정">

</details>

**증빙의 한계** — 01과 02의 제목이 달라 같은 일정의 저장 직후 화면인지는 확인할 수 없다. 07과 08에도 복원 버튼을 누르는 장면은 없다. [기존 배포 검수 기록](docs/test-plan.md?plain=1#L305-L316)과 [복원 근거 및 한계](docs/review-42.md#evidence-45)를 함께 확인할 수 있다.

## 사전평가 대조표

2026년 12월 21일 10:51:49 평가에서 16개 중 7개가 통과했다. 아래는 당시 FAIL 9개 항목을 직접 검토할 수 있도록 정리한 근거다. 보완 후의 점수는 아직 확인하지 않았다.

| 번호 | 평가 항목 | 실제 구현과 설명 |
|---|---|---|
| #2 | 삭제 동작과 결과 화면 | [일정 상세의 이동 버튼](src/components/EventActions.tsx#L38-L43) · [휴지통과 복원 처리](#휴지통-이동과-복원) |
| #5 | 배포 주소와 CRUD 증거 | [우리약속 배포 사이트](https://couple-scheduler-neon.vercel.app/) · [화면 10장과 증빙 한계](#crud-증빙) |
| #6 | 커스텀 훅 분리 이유 | [조회 훅](src/hooks/useCalendarData.ts#L33-L71)과 [변경 훅](src/hooks/useEventMutation.ts#L11-L39)을 분리해 [재조회가 저장을 반복하지 않도록 한 이유](#훅의-책임과-실행-시점) |
| #9 | 공통 상태 UI | [EventLoadState](src/components/EventLoadState.tsx#L9-L14) · [다섯 페이지의 사용처와 빈 상태 처리](#공통-상태-ui-사용처) |
| #10 | 조회 책임을 한곳에 둔 이유 | [응답의 사용자·공간·순서 확인](src/hooks/useCalendarData.ts#L45-L65) · [페이지마다 같은 검사를 반복하지 않는 방법](#훅의-책임과-실행-시점) |
| #11 | Props와 State | [EventForm](src/components/EventForm.tsx#L9-L18) · [부모가 전달한 원본과 폼이 관리하는 편집값](#입력과-제출) |
| #12 | useEffect 실행 조건 | [요청 시작과 정리](src/hooks/useCalendarData.ts#L45-L65) · [첫 실행과 네 가지 의존성](#훅의-책임과-실행-시점) |
| #15 | 라우팅과 렌더링 | [App.tsx의 경로](src/App.tsx#L31-L39) · [일정 등록과 공동 완료의 화면 변화](#라우팅부터-재렌더링까지) |
| #16 | 기술 선택과 연동 과정 | [Supabase 클라이언트](src/lib/supabase.ts#L1-L12) · [선택 이유와 동시 요청 충돌 해결](#supabase와-삭제-정책) |

## 현재 구현 상태

[12월 19일 사전평가 16개 항목 대조표와 배포 화면 증거](docs/review-42.md)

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

[스마트폰 로그인·비밀번호 복구와 실사용 전 점검](docs/mobile-access.md)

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
| `/recover` | RecoveryPage | [main.tsx](src/main.tsx)에서 일반 세션과 분리해 메일 요청과 암호 재설정 처리 |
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

## 과제 목표 달성 및 핵심 구현 설명

일정을 하나 만들고 두 사람이 각자 완료를 확인하는 과정으로 React의 동작을 살펴본다. **렌더링**은 React가 현재 데이터로 화면에 무엇을 보여 줄지 계산하는 과정이다. 버튼을 누른 뒤에는 어떤 값이 바뀌고 어느 컴포넌트가 그 값을 읽는지 따라가면 된다.

[컴포넌트 분리](#컴포넌트를-나눈-기준) · [상태와 입력](#입력과-제출) · [데이터 요청](#훅의-책임과-실행-시점) · [등록과 공동 완료](#라우팅부터-재렌더링까지) · [Supabase](#supabase와-삭제-정책) · [보너스](#보너스-과제)

### 컴포넌트를 나눈 기준

우리 일정과 함께한 약속에는 모두 일정 카드가 필요하다. 카드에 확인 상태를 표시하는 규칙을 한 곳에 두면 두 화면에서 같은 방식으로 보여 줄 수 있다. **페이지는 어떤 데이터를 보여 줄지**, **목록은 몇 개를 어떻게 배치할지**, **카드는 한 일정의 어떤 정보를 표시할지** 맡는다.

[src/components/EventList.tsx · 11~22행](src/components/EventList.tsx#L11-L22)

```tsx
export default function EventList({ items, memberNames, emptyMessage, detailSearch }: EventListProps) {
  if (!items.length) return <EmptyState message={emptyMessage} />

  return (
    <ul className="event-list">
      {items.map(({ event, completion }) => (
        <li key={event.id}>
          <EventCard detailSearch={detailSearch} event={event} completion={completion} memberNames={memberNames} />
        </li>
      ))}
    </ul>
  )
```

[EventsPage](src/pages/EventsPage.tsx)는 선택일 일정을, [RecordsPage](src/pages/RecordsPage.tsx)는 완료 기록과 취소 기록을 각각 넘긴다. EventList는 항목이 없으면 부모가 지정한 문구를 보여 주고, 있으면 일정마다 [EventCard](src/components/EventCard.tsx)를 만든다. `key`로 일정 ID를 사용해 순서가 바뀌어도 React가 항목을 구별할 수 있다.

### 입력과 제출

**Props는 부모가 자식에게 전달하는 값이나 함수**다. **State는 컴포넌트가 다음 렌더링까지 기억하고 갱신하는 값**이다. 여러 화면이 공유하는지, 한 폼에서만 쓰는지에 따라 관리 위치를 정했다.

| 값 | 관리 위치와 이유 |
|---|---|
| 수정 원본 `original` | [수정 페이지](src/pages/EventEditPage.tsx)가 조회해 폼에 props로 넘긴다. 등록 페이지에서는 생략한다. |
| 편집값 `draft`, 제출 시도 `attempted` | [EventForm](src/components/EventForm.tsx)만 사용하므로 폼 안의 state에 둔다. 원본과 편집값을 구별해 저장에 실패해도 입력을 유지한다. |
| 유효한 입력 `input`, 오류 `errors` | 현재 편집값과 원본으로 렌더링할 때마다 계산한다. 따로 저장하면 입력과 오류가 어긋날 수 있다. |
| 선택 날짜 | EventsPage가 주소의 검색 조건으로 관리한다. 상세에서 돌아올 때 선택한 날짜를 복원할 수 있다. |
| 로그인 세션과 공간 | 여러 페이지가 읽으므로 AuthProvider 아래의 Context로 공유한다. |

[src/components/EventForm.tsx · 9~18행](src/components/EventForm.tsx#L9-L18)

```tsx
export default function EventForm({ original }: { original?: ScheduleEvent }) {
  const [params] = useSearchParams()
  const calendar = readCalendarSearch(params)
  const search = calendar ? calendarSearch(calendar) : params.get('from') === 'records' ? '?from=records' : ''
  const back = original ? '/events/' + original.id + search : '/events' + search
  const navigate = useNavigate()
  const [draft, setDraft] = useState(() => initialDraft(calendar?.selectedDate ?? seoulDate(Date.now()), original))
  const [attempted, setAttempted] = useState(false)
  const { busy, error, submit } = useEventMutation()
  const { input, errors } = validateDraft(draft, original)
```

**제목을 한 글자 바꾸면** 입력 이벤트가 아래의 `setDraft`를 호출한다. 이전 초안에서 해당 필드만 바꾸고, 다음 렌더링에서 `value`와 검증 결과가 함께 갱신된다. React 상태로 입력값을 관리하는 이런 방식을 제어 입력이라고 한다.

[src/components/EventForm.tsx · 33~41행](src/components/EventForm.tsx#L33-L41)

```tsx
    const message = attempted && errors[name]
    const props = {
      id: name, name, className: 'text-field', value: draft[name],
      'aria-invalid': !!message, 'aria-describedby': message ? name + '-error' : undefined,
      onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const value = e.target.value
        setDraft(previous => ({ ...previous, [name]: value }))
      },
    }
```

[validateDraft](src/features/events/eventForm.ts)는 앞뒤 공백을 제외한 제목 1~100자, 메모 최대 2,000자, 날짜 순서를 검사한다. 종일은 같은 날 끝나도 되고 시간 일정은 종료가 시작보다 늦어야 한다. 처음 제출하면 잘못된 필드에 오류를 연결하고 첫 오류로 포커스를 옮긴다. 유효하지 않으면 서버 호출을 생략한다. 제출 중에는 aria-busy와 disabled를 적용하고 훅의 pending으로 연속 제출을 막는다. 실패 시 입력을 유지하고 성공하면 반환된 id의 상세로 이동한다.

[src/features/events/eventForm.ts · 55~65행](src/features/events/eventForm.ts#L55-L65)

```ts
export function validateDraft(draft: EventDraft, original?: ScheduleEvent): { errors: Errors, input?: EventInput } {
  const errors: Errors = {}
  const title = draft.title.trim()
  const { startDate, endDate, allDay, startTime, endTime } = draft
  if (!title || [...title].length > 100) errors.title = '제목은 앞뒤 공백을 제외하고 1~100자로 입력해 주세요.'
  if ([...draft.memo].length > 2000) errors.memo = '메모는 2,000자 이내로 입력해 주세요.'
  if (!isLocalDate(startDate)) errors.startDate = '시작 날짜를 확인해 주세요.'
  if (!isLocalDate(endDate)) errors.endDate = '종료 날짜를 확인해 주세요.'
  if (!errors.startDate && !errors.endDate && startDate > endDate) {
    errors.endDate = '종료 날짜는 시작 날짜와 같거나 그 이후여야 해요.'
  }
```

예를 들어 제목이 공백뿐이면 trim을 거친 뒤 빈 문자열이 된다. 이때 errors.title에 안내 문구를 넣는다. 폼은 제출을 시도한 뒤부터 해당 필드 아래에 문구를 보여 준다.

**자식이 부모의 선택 날짜를 바꾸려면 어떻게 할까?** 부모가 날짜와 함께 `onSelect` 함수를 전달한다. 달력에서 날짜를 누르면 자식이 선택한 날짜를 인자로 그 함수를 호출한다. 부모의 `setCalendar`가 URL을 갱신하면 새 날짜와 일정 건수가 표시된다.

[src/pages/EventsPage.tsx · 88~97행](src/pages/EventsPage.tsx#L88-L97)

```tsx
        <Calendar
          calendar={calendar}
          today={today}
          items={data.items}
          onSelect={date => setCalendar(selectCalendarDate(calendar, date))}
        />
      </section>
      <h2 id="selected-events" tabIndex={-1} aria-live="polite">
        선택한 날짜 · {dateLabel} ({selected.total}개)
      </h2>
```

### 훅의 책임과 실행 시점

- [useCalendarData](src/hooks/useCalendarData.ts)는 목록·상세·수정·기록·휴지통의 공통 조회를 맡는다. 각 페이지가 따로 요청하면 사용자와 공간을 확인하거나 늦게 온 응답을 무시하는 처리가 빠질 수 있다. 훅이 한곳에서 검사하고 페이지는 필요한 목록을 고른다. 호출마다 상태는 독립적이다.
- [useEventMutation](src/hooks/useEventMutation.ts)은 사용자가 제출할 때만 저장·확인·휴지통 이동 등의 RPC를 호출한다. 중복 요청 잠금과 오프라인·충돌 오류 처리를 공유한다. 조회 재시도와 저장을 분리해 재조회가 쓰기 요청을 반복하지 않도록 했다.

[src/hooks/useCalendarData.ts · 33~43행](src/hooks/useCalendarData.ts#L33-L43)

```ts
export function useCalendarData({ refreshOnFocus = true } = {}) {
  const { session, space } = useAuth()
  const viewer = session?.user.id
  const spaceId = space?.id
  const [data, setData] = useState<ReturnType<typeof prepare> | null>()
  const [revision, setRevision] = useState(0)

  function refresh() {
    setData(undefined)
    setRevision(n => n + 1)
  }
```

훅은 data와 revision만 상태로 기억한다. refresh를 부르면 이전 데이터를 비우고 갱신 번호를 올린다. 아래의 useEffect가 이 번호 변화를 감지해 요청을 시작한다.

**언제 요청하는가?** 첫 렌더링 결과가 화면의 문서 구조(DOM)에 반영된 뒤 `useEffect`가 실행된다. 아래는 조회를 시작하고 응답을 검사하는 부분이다. RPC는 앱에서 서버의 데이터베이스 함수를 호출하는 방식이다.

[src/hooks/useCalendarData.ts · 45~58행](src/hooks/useCalendarData.ts#L45-L58)

```ts
  useEffect(() => {
    const controller = new AbortController()
    let latest = 0
    async function load() {
      const request = ++latest
      const { data, error } = await supabase.rpc('calendar_data')
        .abortSignal(controller.signal).overrideTypes<Snapshot, { merge: false }>()
      if (controller.signal.aborted || request !== latest) return
      if (error || !data || !('viewer' in data) || data.viewer !== viewer || data.spaceId !== spaceId) {
        setData(null)
        return
      }
      setData(prepare(data))
    }
```

늦게 끝난 과거 요청이 최신 일정을 덮어쓰지 않도록 요청 번호를 비교한다. 응답의 사용자와 공간이 현재 값과 달라도 데이터를 표시하지 않는다.

[src/hooks/useCalendarData.ts · 59~65행](src/hooks/useCalendarData.ts#L59-L65)

```ts
    void load()
    if (refreshOnFocus) window.addEventListener('focus', load)
    return () => {
      controller.abort()
      window.removeEventListener('focus', load)
    }
  }, [viewer, spaceId, refreshOnFocus, revision])
```

마지막 줄의 배열이 **의존성 배열**이다. React는 다음 렌더링에서 각 값을 이전과 비교한다. 값 하나라도 바뀌면 이전 요청과 이벤트 등록을 정리한 후 다시 실행한다. 화면을 떠날 때도 정리한다.

- `viewer`, `spaceId`는 누구의 어느 공간을 읽을지 결정한다.
- `refreshOnFocus`는 창으로 돌아왔을 때 재조회할지 정한다. 창 복귀 시 등록된 `load`가 직접 실행된다. 수정 페이지는 편집 시작 버전을 보존하려고 이 옵션을 끈다.
- `revision`은 다시 조회할 때 올리는 번호다. 저장 성공이나 재시도 후 `refresh()`가 번호를 올린다. 폼에 글자를 입력하는 것만으로는 이 네 값이 바뀌지 않는다.

### 비동기 조회의 네 가지 상태

[src/hooks/useCalendarData.ts · 67~71행](src/hooks/useCalendarData.ts#L67-L71)

```ts
  // 빈 목록도 정상 응답이다. 휴지통과 기록은 각 목록의 길이를 따로 확인한다.
  if (data === undefined) return { data, refresh, status: 'loading' } as const
  if (data === null) return { data, refresh, status: 'error' } as const
  const status = data.items.length === 0 ? 'empty' : 'success'
  return { data, refresh, status } as const
```

| 상태 | 판단 기준 | 사용자가 보는 화면 |
|---|---|---|
| 로딩 | 처음 조회하거나 수동 갱신해 data가 undefined | [EventLoadState](src/components/EventLoadState.tsx)가 Loading으로 진행 상황을 알린다. |
| 실패 | 조회 오류나 응답 불일치로 data가 null | ErrorState가 원인을 확인하도록 안내하고 다시 시도 버튼으로 refresh를 호출한다. |
| 빈 상태 | 정상 응답에 활성 일정이 0건 | EmptyState가 새 약속을 제안한다. 달력은 계속 선택할 수 있다. |
| 성공 | 활성 일정이 1건 이상 | 달력과 목록을 표시한다. 선택한 날만 비어 있다면 그날의 빈 안내가 나온다. |

예를 들어 모든 일정을 휴지통으로 옮기면 활성 일정은 0건이다. [휴지통](src/pages/TrashPage.tsx)은 `data.trash.length`를 따로 확인하므로 보관 중인 약속을 계속 보여 준다.

### 휴지통 이동과 복원

1. **상세에서 이동 요청** — [EventDetailPage](src/pages/EventDetailPage.tsx#L41-L42)가 [EventActions](src/components/EventActions.tsx#L29-L45)에 일정과 완료 상태를 넘긴다. 현재 버전에 두 사람 모두 확인한 활성 일정에서 ‘휴지통으로 이동’을 누르고 확인하면 `trash` 요청을 보낸다.
2. **서버에서 Soft Delete 처리** — [useEventMutation](src/hooks/useEventMutation.ts#L11-L20)이 일정 ID와 버전을 `event_action`에 보낸다. [서버 함수](supabase/migrations/20261218020000_event_lifecycle.sql#L62-L77)는 소속 공간과 버전을 확인하고 일정 행을 잠근 뒤 공동 완료를 다시 검사한다. 조건이 맞으면 상태를 `trashed`로 바꾸고 이동 기록을 남긴다.
3. **결과 표시** — [요청 성공 후 재조회](src/components/EventActions.tsx#L20-L25)하면 [useCalendarData](src/hooks/useCalendarData.ts#L23-L30)가 보관된 일정을 분류한다. [TrashPage](src/pages/TrashPage.tsx#L17-L25)는 해당 일정을 카드와 복원 버튼으로 보여 준다.
4. **복원** — [휴지통 목록](src/pages/TrashPage.tsx#L22-L25)이나 [상세](src/components/EventActions.tsx#L78-L79)에서 ‘복원하기’를 누르면 [변경 훅](src/hooks/useEventMutation.ts#L13-L16)이 [restore_event](supabase/migrations/20261218000100_couple.sql#L204-L212)를 호출한다. 서버는 같은 공간·버전의 휴지통 일정을 `active`로 되돌리고 이동자와 이동 시각을 비운다. 두 사람의 확인은 유지된다.

**평가자 확인 사항** — [미션 계획](docs/mission-plan.md?plain=1#L51)에 따라 삭제는 복구 가능한 Soft Delete로 구현했다. 과제의 삭제 요건으로 인정되는지 확인이 필요하다. 영구 삭제는 제공하지 않는다.

### 공통 상태 UI 사용처

[EventLoadState](src/components/EventLoadState.tsx#L9-L14)는 조회를 기다릴 때 [Loading](src/components/Loading.tsx)을, 조회에 실패했을 때 [ErrorState](src/components/ErrorState.tsx)와 재시도 버튼을 표시한다. **조회가 성공했지만 보여 줄 항목이 없을 때**는 [EmptyState](src/components/EmptyState.tsx)가 화면에 맞는 안내를 표시한다.

| 페이지 | EventLoadState 호출 위치 | 조회 성공 후 빈 상태를 판단하는 기준 |
|---|---|---|
| 우리 일정 | [EventsPage 45~46행](src/pages/EventsPage.tsx#L45-L46) | [활성 일정이 없음](src/pages/EventsPage.tsx#L65)과 [선택한 날짜에만 일정이 없음](src/pages/EventsPage.tsx#L98-L103)을 구분한다. |
| 일정 상세 | [EventDetailPage 19행](src/pages/EventDetailPage.tsx#L19) | [요청한 ID의 일정을 찾지 못했다.](src/pages/EventDetailPage.tsx#L45-L47) |
| 일정 수정 | [EventEditPage 11행](src/pages/EventEditPage.tsx#L11) | [수정 가능한 활성 일정에 해당 ID가 없다.](src/pages/EventEditPage.tsx#L13-L19) |
| 함께한 약속 | [RecordsPage 17행](src/pages/RecordsPage.tsx#L17) | [완료 기록과 취소 기록](src/pages/RecordsPage.tsx#L18-L24)을 따로 확인한다. |
| 휴지통 | [TrashPage 15행](src/pages/TrashPage.tsx#L15) | [보관된 일정이 없다.](src/pages/TrashPage.tsx#L17) |

우리 일정과 함께한 약속은 목록이 비면 [EventList가 EmptyState를 호출](src/components/EventList.tsx#L11-L12)한다. 활성 일정이 없어도 휴지통에는 일정이 있을 수 있으므로 각 화면이 필요한 목록을 확인한다.

### 라우팅부터 재렌더링까지

주소를 보고 어떤 페이지를 표시할지 결정하는 것이 라우팅이다. 아래 경로들은 로그인과 공간 확인을 거친다. `:id` 자리에는 실제 일정 ID가 들어간다.

[src/App.tsx · 31~39행](src/App.tsx#L31-L39)

```tsx
        <Route element={<ProtectedRoute />}>
          <Route path="events" element={<EventsPage />} />
          <Route path="events/new" element={<EventCreatePage />} />
          <Route path="events/:id" element={<EventDetailPage />} />
          <Route path="events/:id/edit" element={<EventEditPage />} />
          <Route path="records" element={<RecordsPage />} />
          <Route path="trash" element={<TrashPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
```

#### 사례 1 · 일정 등록

1. **경로와 컴포넌트** — 달력에서 ‘우리 일정 만들기’를 누르면 `/events/new`에 연결된 [EventCreatePage](src/pages/EventCreatePage.tsx)가 EventForm을 표시한다.
2. **상태와 이벤트** — 선택일로 초안을 만들고 입력할 때마다 draft를 갱신한다. 저장을 누르면 아래 save가 브라우저의 기본 폼 제출을 막고 attempted를 켠다.
3. **화면 변화** — 제목에 공백만 입력했다면 오류가 보이고 해당 칸으로 포커스가 이동한다. 유효하면 submit이 저장을 요청한다. 성공하면 반환된 ID로 상세 주소를 열어 저장한 내용을 다시 읽는다.

[src/components/EventForm.tsx · 20~30행](src/components/EventForm.tsx#L20-L30)

```tsx
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setAttempted(true)
    if (!input) {
      const first = Object.keys(errors)[0]
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    const id = await submit({ kind: 'save', input, original })
    if (id) navigate('/events/' + id + search, { replace: true })
  }
```

#### 사례 2 · 두 사람의 공동 완료

1. 카드의 상세 링크를 누르면 React Router가 `/events/:id`를 [EventDetailPage](src/pages/EventDetailPage.tsx)에 연결한다.
2. 페이지는 조회 중 Loading을 표시한다. 응답이 오면 useParams로 읽은 id에 맞는 일정과 [EventActions](src/components/EventActions.tsx)를 렌더링한다.
3. ‘나는 함께 마쳤어요’를 누르면 submit이 busy를 켜고 현재 버전과 확인 여부를 set_confirmation에 전달한다. 서버는 로그인한 본인의 확인만 처리한다.
4. 성공하면 refresh가 revision을 올려 다시 조회한다. 새 데이터로 화면이 갱신되면 내 버튼은 ‘내 완료 확인 취소’로 바뀐다. 상대방이 이미 확인했다면 공동 완료가 되어 휴지통 이동도 가능해진다.

[src/components/EventActions.tsx · 29~37행](src/components/EventActions.tsx#L29-L37)

```tsx
      {/* 활성 일정에서는 내 확인만 바꾼다. 공동 완료 여부로 이동과 취소 요청을 구분한다. */}
      {event.status === 'active' && mine && <>
        <div className="home-actions">
          <button className="button-primary" disabled={busy}
            onClick={() => run({ kind: 'confirm', event, confirmed: !mine.confirmed })}>
            {mine.confirmed ? '내 완료 확인 취소' : '나는 함께 마쳤어요'}
          </button>
          {!busy && <Link to={'edit' + search}>일정 수정하기</Link>}
        </div>
```

`!mine.confirmed`는 자신의 확인 여부를 반대로 바꿔 요청한다. 조회가 끝나면 아래 함수가 확인한 구성원 수를 다시 계산한다.

[src/features/events/completion.ts · 23~32행](src/features/events/completion.ts#L23-L32)

```ts
  const confirmed = new Set(
    confirmations
      .filter(row => event.status !== 'cancelled' && row.eventId === event.id && row.eventVersion === event.version &&
        ids.has(row.userId))
      .map(row => row.userId),
  )
  return {
    status: confirmed.size === 2 ? 'complete' : confirmed.size === 1 ? 'partial' : 'none',
    members: local.map(({ userId }) => ({ userId, confirmed: confirmed.has(userId) })),
  }
```

**한 사람의 확인만으로 공동 완료가 되지 않는 이유**는 현재 버전에 확인한 구성원의 ID를 중복 없이 모으기 때문이다. 한 명이면 `partial`, 두 명이면 `complete`다. 실제 일정 내용을 수정하면 버전이 올라가 이전 확인은 계산에서 빠진다. [함께한 약속](src/pages/RecordsPage.tsx)은 활성 일정 중 공동 완료한 것만 완료 기록에 표시한다.

### Supabase와 삭제 정책

공동 일정은 로그인한 사람과 소속 공간을 함께 검사해야 한다. Supabase를 선택한 이유는 Auth의 사용자 식별자를 PostgreSQL의 RLS와 함수에서 사용하고, 두 사람이 동시에 바꾸는 일정도 한 트랜잭션에서 검사할 수 있기 때문이다.

[클라이언트](src/lib/supabase.ts)에 공개 설정을 연결하고 로그인 세션으로 활성 공간을 조회한다. calendar_data로 읽고 save_event로 등록·수정한다. 실제 검증에서 한 사람이 완료를 취소하는 순간 상대방이 휴지통으로 옮기면 먼저 본 화면의 조건이 달라졌다. [DB 함수](supabase/migrations/20261218020000_event_lifecycle.sql)가 같은 일정 행을 잠그고 조건을 다시 검사해 한 요청만 성공했다. [검수 계획 14장](docs/test-plan.md)에 동시 요청 결과가 있다.

[src/hooks/useEventMutation.ts · 11~20행](src/hooks/useEventMutation.ts#L11-L20)

```ts
function send(change: Change) {
  if (change.kind === 'save') return supabase.rpc('save_event', saveArguments(change.input, change.original))
  const target = { p_id: change.event.id, expected: change.event.version }
  if (change.kind === 'confirm') return supabase.rpc('set_confirmation', { ...target, confirmed: change.confirmed })
  if (change.kind === 'restore') return supabase.rpc('restore_event', target)
  return supabase.rpc('event_action', {
    ...target, p_action: change.kind, p_request: change.event.request?.id ?? null,
    p_reason: change.reason?.trim() || null,
  })
}
```

`send`는 사용자의 동작에 맞는 서버 함수를 고른다. 확인·복원 요청에 보내는 `expected`는 사용자가 보고 있던 일정 버전이다. 그 사이 다른 사람이 내용을 바꿨다면 서버가 오래된 버전의 요청을 거부한다. RLS는 계정에 따라 읽을 수 있는 데이터 행을 제한하고, 변경 함수는 소속 공간과 동작별 조건을 다시 확인한다.

[supabase/migrations/20261218020000_event_lifecycle.sql · 62~75행](supabase/migrations/20261218020000_event_lifecycle.sql#L62-L75)

```sql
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
```

첫 두 줄에서 사용자의 활성 공간을 찾고 같은 공간·일정·버전의 행을 잠근다. 이때 다른 요청은 같은 행을 변경하려면 기다려야 한다. 잠금을 얻은 뒤 공동 완료 상태를 확인하므로 두 사람이 거의 동시에 버튼을 눌러도 화면을 열었을 때의 판단만으로 휴지통 이동을 처리하지 않는다.

이동 후에는 활성 목록과 완료 기록에서 빠진다. [휴지통 이동과 복원](#휴지통-이동과-복원)에서 버튼부터 서버 처리까지 따라갈 수 있다.

### 보너스 과제

#### Context · 여러 화면에서 로그인 상태 공유

[src/features/auth/AuthProvider.tsx · 55~59행](src/features/auth/AuthProvider.tsx#L55-L59)

```tsx
  return (
    <AuthContext.Provider value={{ session, space, failed, refresh }}>
      {children}
    </AuthContext.Provider>
  )
```

[AuthProvider](src/features/auth/AuthProvider.tsx) 안의 SpaceProvider가 세션과 공간을 제공한다. 아래쪽의 메뉴와 보호 경로는 [useAuth](src/features/auth/context.ts)로 필요한 값을 읽는다. 중간 컴포넌트마다 같은 props를 전달할 필요가 없다. 사용자 ID가 바뀌면 SpaceProvider의 key가 바뀌어 이전 계정의 조회 상태가 남지 않는다.

#### Memoization · 선택일 집계 재사용

[src/pages/EventsPage.tsx · 21~28행](src/pages/EventsPage.tsx#L21-L28)

```tsx
  const [params, setParams] = useSearchParams()
  const calendar = useMemo(() => readCalendarSearch(params), [params])
  const selectedDate = calendar?.selectedDate
  const selected = useMemo(() => data && selectedDate
    ? getDateSummary(data.items, selectedDate) : null, [data, selectedDate])
  function setCalendar(next: CalendarState) {
    setParams(calendarSearch(next), { replace: true })
  }
```

[EventsPage](src/pages/EventsPage.tsx)는 `useMemo`로 선택한 날짜의 일정과 건수를 계산한다. 조회 데이터와 선택 날짜가 같으면 다른 달로 이동해도 이전 집계 결과를 재사용할 수 있다. 새 조회 결과가 오거나 날짜를 다시 선택해 값이 달라지면 다시 계산한다. 이 최적화의 대상은 화면에 표시할 계산 결과다.

#### Auth · 로그인과 보호 경로

[src/components/ProtectedRoute.tsx · 7~15행](src/components/ProtectedRoute.tsx#L7-L15)

```tsx
export default function ProtectedRoute() {
  const { session, space, failed, refresh } = useAuth()
  const { pathname, search, hash } = useLocation()
  if (session === null) return <Navigate replace to="/login" state={{ pathname, search, hash }} />
  if (failed) return (
    <ErrorState message="공간을 불러올 수 없어요. 데이터베이스 연결과 설정을 확인해 주세요." onRetry={refresh} />
  )
  if (!session || space === undefined) return <Loading message="연결을 확인하고 있어요." />
  if (!space && !/^\/connect\/?$/.test(pathname)) return <Navigate replace to="/connect" />
```

[LoginPage](src/pages/LoginPage.tsx)의 `signInWithPassword`가 이메일과 비밀번호를 확인한다. [ProtectedRoute](src/components/ProtectedRoute.tsx)는 인증 상태를 아직 모르면 기다리고, 비로그인이 확인되면 원래 주소를 기억해 로그인으로 안내한다. 로그인했지만 공간이 없으면 연결 화면으로 보낸다. 주소를 직접 입력해도 일정 데이터를 조회하거나 변경하려면 서버의 권한 검사를 통과해야 한다.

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

## 개발 과정에서의 성찰 및 향후 발전 방향

### 1. 부부 공동 일정 관리와 신뢰 형성

우리약속은 단순한 일정 관리 프로그램을 넘어, 부부가 함께 약속하고 실천하며, 일정한 기간이 지난 후 함께한 일정을 돌아보면서 서로에 대한 신뢰를 쌓아가는 프로그램을 목표로 개발하였다.

이러한 목적에 집중하다 보니 개발 과정에서는 부부만의 독립적인 일정 공간을 보장하고, 다른 사람이 해당 공간에 접근하지 못하도록 하는 개인정보 보호와 데이터 접근 제어를 중요하게 다루었다.

### 2. 공동 일정과 개인 일정에 대한 재고

개발을 진행하면서 일정이라는 것이 반드시 부부의 공동 일정만으로 구성되는 것은 아니라는 점을 깨달았다.

부부라 하더라도 각자의 삶과 개인적인 영역이 존재하며, 상대방과 공유해야 할 개인 일정도 있지만 자신만 알고 싶은 개인 일정도 있을 수 있다. 초기 개발 과정에서는 이러한 개인의 독립성과 일정 관리의 다양성을 충분히 고려하지 못하였다.

향후에는 일정을 다음과 같이 구분하여 프로그램의 활용도를 높이고자 한다.

- **공동 일정:** 부부가 함께 계획하고 실천하며 완료를 확인하는 일정
- **공유 개인 일정:** 개인의 일정이지만 상대방도 알 필요가 있어 공유하는 일정
- **비공개 개인 일정:** 일정의 소유자만 조회하고 관리할 수 있는 일정

비공개 개인 일정은 단순히 화면에서 숨기는 것이 아니라 데이터베이스 차원에서도 접근 권한을 분리하도록 설계할 필요가 있다.

### 3. 향후 발전 방향

앞으로 실제 부부가 프로그램을 사용하면서 느끼는 불편함과 필요성을 바탕으로 기능을 개선하고자 한다.

특히 부부 공동체의 신뢰 형성과 개인의 독립성 및 자기결정권이 조화를 이루도록 발전시켜 나갈 것이다.

우리약속이 서로의 일상을 감시하거나 통제하는 도구가 아니라, 서로를 존중하면서 함께한 시간을 기억하고 감사하는 도구가 되기를 기대한다.

위의 개인 일정 관리 기능은 현재 구현된 기능이 아니며, 실제 사용 경험을 바탕으로 검토할 향후 개발 과제이다.
