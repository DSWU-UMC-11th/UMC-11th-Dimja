# 9주차 프론트 — Next.js

| 폴더 | 내용 |
| --- | --- |
| `nextjs-example/` | 워크북 실습 (2~5단원) |
| `umcine/` | 필수 미션: week08 UMCine를 Next.js(App Router)로 마이그레이션 |

## 실행 방법 (macOS)

```bash
cd frontend/week09/nextjs-example && pnpm install && pnpm dev      # http://localhost:3000
cd frontend/week09/umcine && pnpm install && pnpm dev              # http://localhost:5173
```

- `umcine`는 백엔드(week08) CORS가 `http://localhost:5173`만 허용해서 **5173 포트**로 실행해요.
- 백엔드(`backend/week08`, 8080)를 먼저 켜 두어야 로그인, 즐겨찾기, 평점이 동작해요.

---

## 필수 미션 기록

### 1. 라우트 매핑 (TanStack Router → Next.js)

| 기존 (`src/routes`) | Next.js (`src/app`) | 컴포넌트 종류 |
| --- | --- | --- |
| `__root.tsx` | `layout.tsx` + `providers.tsx` | Server + Client(Providers) |
| `index.tsx` (`?page`) | `page.tsx` (`searchParams`) | Server |
| `search.tsx` (`?query`) | `search/page.tsx` | Server + Client(SearchForm) |
| `movies.$movieId.tsx` | `movies/[movieId]/page.tsx` | Server + Client(즐겨찾기, 평점) |
| `login.tsx`, `signup.tsx` | `login/page.tsx`, `signup/page.tsx` | Client 화면 |
| `(auth)/_auth.tsx` | `(auth)/layout.tsx` | Client(AuthLayout) |
| `(auth)/_auth/my/index.tsx`, `edit.tsx` | `(auth)/my/page.tsx`, `my/edit/page.tsx` | Client 화면 |
| `notFoundComponent` | `not-found.tsx`, `movies/[movieId]/not-found.tsx` | Server |
| (없음) | `error.tsx` | Client |
| (없음) | `api/movies/[movieId]/route.ts` | Route Handler |

### 2. 전용 API 교체

| TanStack Router | Next.js |
| --- | --- |
| `<Link to="/movies/$movieId" params={...}>` | `<Link href={`/movies/${id}`}>` (`next/link`) |
| `<Link search={{ page }}>` | `<Link href={`/?page=${page}`}>` |
| `activeProps`, `activeOptions` | `usePathname()`으로 비교해 클래스 적용 |
| `useNavigate()` / `navigate({ to })` | `useRouter()` / `router.push()`, `router.replace()` |
| `useSearch({ from })` | 페이지 `searchParams` prop (`await`) |
| `useParams({ from })` | 페이지 `params` prop (`await`) |
| `validateSearch` | `parsePage()` 등 직접 검사 |
| `beforeLoad` + `redirect()` | Client Component의 `useEffect` + `router.replace()` |
| `<Navigate to>` | `useEffect` + `router.replace()` |
| `<Outlet />` | `layout.tsx`의 `children` |

### 3. 라이브러리 설정 오류 수정

| 문제 | 수정 |
| --- | --- |
| `import.meta.env.VITE_*`는 Next.js에 없음 | `process.env`로 변경. 브라우저에서 쓰는 값은 `NEXT_PUBLIC_API_BASE_URL`, TMDB 토큰은 서버 전용 `TMDB_ACCESS_TOKEN` |
| `src/pages` 폴더를 Next.js가 **Pages Router**로 인식 | `src/views`로 이름 변경 |
| `main.tsx`의 `QueryClientProvider` | `app/providers.tsx`("use client")로 옮기고 `useState`로 QueryClient를 한 번만 생성 |
| zustand `persist`가 서버 렌더링 때 `localStorage`를 찾음, 첫 화면 hydration 불일치 | `skipHydration: true`로 설정하고 Providers의 `useEffect`에서 `persist.rehydrate()` 호출, `hasHydrated` 값으로 로그인 상태 확인 시점을 맞춤 |
| `vite.config.ts`의 Tailwind/Router 플러그인 | `next.config.ts`의 기본 Turbopack 설정 사용, `routeTree.gen.ts` 불필요 |
| 외부 이미지 | `images.remotePatterns`에 `image.tmdb.org` 등록 |

### 4. Server / Client 경계

| 구분 | 파일 | 이유 |
| --- | --- | --- |
| Server | 영화 목록, 검색 결과, 영화 상세, MovieCard, Pagination, Footer | TMDB 데이터를 서버에서 조회, 토큰 비공개, 상호작용 없음 |
| Client | Header, AuthLayout, BookmarkButton, FavoriteButton, RatingSection, SearchForm, 로그인·회원가입·마이페이지 화면, error.tsx | `localStorage` 토큰, 클릭·입력 상태, `alert`/`confirm`, TanStack Query |

- 브라우저 API(`localStorage`, `alert`, `confirm`)는 이벤트 핸들러와 `useEffect` 안에서만 실행돼요.
- TMDB 토큰은 `import "server-only"`가 붙은 `config/server-env.ts`, `api/tmdb-client.ts`에서만 사용해요. 마이페이지(Client)는 `/api/movies/[movieId]` Route Handler를 거쳐 영화 정보를 받아요.

### 5. 최종 확인 결과

`pnpm lint` 통과, `pnpm build` 결과:

```
┌ ◐ /
├ ƒ /api/movies/[movieId]
├ ○ /login
├ ◐ /movies/[movieId]
├ ○ /my
├ ○ /my/edit
├ ◐ /search
└ ○ /signup
```

- `○` 로그인·회원가입·마이페이지는 정적 셸이고, 로그인 데이터는 브라우저에서 불러와요.
- `◐` 목록·검색·상세는 제목과 로딩 화면을 미리 만들고, TMDB 데이터는 요청 시 서버에서 채워요.
