import { Suspense } from "react";
import { getMovies } from "../../api/movies/get-movies";
import MovieGrid from "../../components/movies/movie-grid";
import Pagination from "../../components/movies/pagination";
import { toMovieCardItem } from "../../utils/movies/to-movie-card-item";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

interface MovieListPageProps {
  searchParams: SearchParams;
}

// TanStack Router의 validateSearch 역할: 1 이상의 정수만 페이지로 사용해요.
function parsePage(value: string | string[] | undefined) {
  const page = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

// 제목은 미리 만들어 두고, 요청마다 달라지는 목록만 Suspense 안에서 준비해요.
export function MovieListPage({ searchParams }: MovieListPageProps) {
  return (
    <main className="mx-auto max-w-[1440px] px-20 py-8">
      <h1 className="text-3xl font-bold">영화 목록</h1>
      <Suspense
        fallback={
          <p className="mt-6 text-gray-500">영화 목록을 불러오는 중이에요.</p>
        }
      >
        <MovieListSection searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

// Server Component에서 TMDB에 바로 요청해요. 실패하면 app/error.tsx가 보여요.
async function MovieListSection({ searchParams }: MovieListPageProps) {
  const page = parsePage((await searchParams).page);
  const data = await getMovies({ page });

  const movies = data.results;
  const totalPages = Math.min(data.total_pages, 500);

  return (
    <>
      <div className="mt-6">
        {movies.length === 0 ? (
          <p className="text-gray-500">조건에 맞는 영화가 없어요.</p>
        ) : (
          <MovieGrid movies={movies.map(toMovieCardItem)} />
        )}
      </div>
      <Pagination currentPage={page} totalPages={totalPages} />
    </>
  );
}
