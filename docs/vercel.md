# 우리약속 · Vercel 배포 준비

가상 계정 전용 미션 시제품이다. 실제 배포는 별도 승인 후 진행한다. GitHub의 배포 대상 브랜치에 [vercel.json](../vercel.json)이 포함되어 있는지 먼저 확인한다.

## 직접 배포하는 순서

1. [Vercel 가입](https://vercel.com/signup)에서 GitHub로 로그인한다. Dashboard → Add New → Project에서 GitHub를 연결하고 `couple_scheduler` 저장소만 허용해 Import를 선택한다. [Git 가져오기 안내](https://vercel.com/docs/git)
2. Production Branch는 `main`, Framework Preset은 **Vite**, Root Directory는 저장소 루트, Build Command는 `npm run build`, Output Directory는 `dist`로 확인한다. 설치 명령은 `npm ci`를 사용한다. 로컬 검사와 같은 [Node.js 26.x](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)를 권장한다.
3. Environment Variables의 **Production**에 아래 두 값만 입력한다. 기존 프로젝트의 SQL 마이그레이션 두 개는 이미 적용돼 있다. 다시 실행하지 않는다.
4. 아래 보안 조건을 확인하고 배포 승인 후 **Deploy**를 누른다. 완료되면 프로젝트의 고정 Production 도메인을 복사한다. 환경변수를 바꾼 경우 새 빌드를 배포한다. Git 연결 후에는 main 변경이 새 배포를 유발할 수 있다. [Vercel 환경변수](https://vercel.com/docs/environment-variables)
5. Supabase Dashboard → Authentication → URL Configuration에서 **Site URL**에 고정 주소 전체를 저장한다. 예시는 `https://your-project.vercel.app`이다. 아래 Redirect URLs 설명에 따라 실제 사용하는 경로만 허용한다.

| Vercel 변수 | 가상 계정용 Supabase 프로젝트에서 가져올 값 |
|---|---|
| `VITE_SUPABASE_URL` | 프로젝트의 HTTPS Project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | 프로젝트의 Publishable Key |

브라우저에 포함되는 값이다. 서버 비밀 키, service_role 키, DB 비밀번호, 테스트 계정 정보는 입력하지 않는다. 로컬 파일 전체를 업로드하지 않는다. Preview가 필요하면 가상 데이터 전용 환경을 별도로 지정한다.

## 인증과 경로

- 현재 로그인은 이메일과 비밀번호 방식이고 URL에서 세션을 읽지 않는다. 앱 내부의 로그인 후 복귀와 `/connect#invite=…`는 React Router가 처리한다. 일반 로그인은 별도 인증 콜백 등록이 필요 없다.
- #49 비밀번호 재설정은 기본 Site URL의 HTTPS 홈으로 돌아온 PKCE 코드를 사용한다. 일반 로그인 세션과 분리된 `/recover`에서 처리한다. [메일 발송 조건과 검증](mobile-access.md)을 확인한다. 개인 메일로 테스트하기 전에 가상 계정과 수신 가능한 검수용 메일함으로 먼저 확인한다.
- 향후 다른 콜백 주소나 OAuth를 도입할 때만 실제 구현한 콜백의 전체 HTTPS 주소를 **Redirect URLs → Add URL**에 등록한다. 개발용은 실제 사용하는 로컬 주소와 포트를 지정한다. 전체 Vercel 도메인 와일드카드나 초대 토큰을 등록하지 않는다. [Supabase Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
- [Vercel의 Vite SPA 설정](https://vercel.com/docs/frameworks/frontend/vite)에 따라 정적 파일 외의 경로를 `/index.html`로 내부 연결한다. 주소창의 원래 경로를 유지해 BrowserRouter가 상세·수정·Not Found 화면을 선택한다.

## 공개 전후 확인

- 공개 전에는 공개 가입·익명 로그인 차단, RLS·권한과 가상 데이터만 사용하는지 재확인한다. [기획서 6.7절](planning.md)의 탈퇴·연결 해제·개인정보 삭제 요청 처리 및 백업 범위 안내는 공개 전에 정리해야 한다. 담당자와 절차는 미확정이다.
- 배포 후 시크릿 창에서 로그인·직접 URL·새로고침·정적 파일 로딩을 확인한다. 보호 경로는 로그인으로 이동해야 한다. 사전 등록한 가상 계정으로 실제 상세·수정 주소와 달력 선택일 복귀, 로그아웃 후 뒤로가기, 타 공간 접근 차단을 확인한다.
- 스마트폰 두 대의 실제 검증과 운영 전 전체 검수는 별도로 진행한다. [검증 기록](test-plan.md#vercel-check)
