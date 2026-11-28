import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { searchMovies } from "../../api/movies/search-movies";
import { BookmarkButton } from "../../components/bookmark-button";
import { getTmdbPosterUrl } from "../../utils/movies/tmdb-image";
import { SearchForm } from "./search-form";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

interface SearchPageProps {
  searchParams: SearchParams;
}

export function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <main className="mx-auto max-w-[1440px] px-20 py-8">
      <h1 className="text-3xl font-bold text-gray-900">영화 검색</h1>
      <Suspense fallback={<div className="mt-6 h-12 rounded-lg bg-gray-100" />}>
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function SearchContent({ searchParams }: SearchPageProps) {
  const rawQuery = (await searchParams).query;
  const query = typeof rawQuery === "string" ? rawQuery : "";
  const normalizedQuery = query.trim();

  return (
    <>
      {/* 검색어가 바뀌면 key가 바뀌어 입력값이 URL의 검색어로 다시 시작해요. */}
      <SearchForm key={query} initialQuery={query} />

      {!normalizedQuery ? (
        <p className="mt-16 text-center text-sm text-gray-500">
          검색어를 입력해 주세요.
        </p>
      ) : (
        <Suspense
          key={normalizedQuery}
          fallback={
            <p className="py-16 text-center text-sm text-gray-500">
              검색 결과를 불러오는 중이에요.
            </p>
          }
        >
          <SearchResults query={query} normalizedQuery={normalizedQuery} />
        </Suspense>
      )}
    </>
  );
}

async function SearchResults({
  query,
  normalizedQuery,
}: {
  query: string;
  normalizedQuery: string;
}) {
  const data = await searchMovies({ query: normalizedQuery });
  const searchResults = data.results;

  return (
    <section className="mt-8">
      <div className="flex items-end justify-between border-b border-gray-200 pb-3">
        <h2 className="text-sm font-bold text-gray-900">‘{query}’ 검색 결과</h2>
        <p className="text-xs text-gray-400">영화 {searchResults.length}편</p>
      </div>

      {searchResults.length === 0 ? (
        <p className="py-16 text-center text-sm text-gray-500">
          검색 결과가 없어요.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-x-10 lg:grid-cols-2">
          {searchResults.map((movie) => {
            const posterUrl = getTmdbPosterUrl(movie.poster_path);

            return (
              <li key={movie.id} className="flex gap-5 border-b border-gray-200 py-6">
                {posterUrl ? (
                  <Image
                    className="aspect-[2/3] w-32 shrink-0 rounded-lg object-cover"
                    src={posterUrl}
                    alt={`${movie.title} 포스터`}
                    width={128}
                    height={192}
                  />
                ) : (
                  <div className="flex aspect-[2/3] w-32 shrink-0 items-center justify-center rounded-lg bg-gray-200 text-xs text-gray-500">
                    이미지 없음
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-gray-900">{movie.title}</h3>
                  <p className="mt-1 text-xs text-gray-400">
                    {movie.original_title} · {movie.release_date}
                  </p>
                  <p className="mt-3 line-clamp-3 text-sm text-gray-600">
                    {movie.overview}
                  </p>
                  <Link
                    href={`/movies/${movie.id}`}
                    className="mt-3 inline-block text-xs font-semibold text-blue-600"
                  >
                    상세 보기 →
                  </Link>
                  <BookmarkButton movieId={movie.id} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
