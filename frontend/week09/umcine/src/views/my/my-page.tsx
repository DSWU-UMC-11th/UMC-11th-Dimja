"use client"; // 로그인 토큰이 필요한 API를 브라우저에서 요청해요.

import Image from "next/image";
import Link from "next/link";
import { useQueries, useQuery } from "@tanstack/react-query";
import { getFavorites } from "../../api/favorites/get-favorites";
import { getMe } from "../../api/members/me";
import { fetchMovieDetail } from "../../api/movies/fetch-movie-detail";
import { useRemoveFavoriteMutation } from "../../hooks/use-favorite-mutations";
import { getTmdbPosterUrl } from "../../utils/movies/tmdb-image";

export function MyPage() {
  const meQuery = useQuery({
    queryKey: ["members", "me"],
    queryFn: getMe,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const favoritesQuery = useQuery({
    queryKey: ["favorites"],
    queryFn: getFavorites,
  });
  const removeFavoriteMutation = useRemoveFavoriteMutation();

  // 즐겨찾기 응답에는 영화 ID만 있어서, 영화 정보는 Route Handler(/api/movies/[movieId])로 가져와요.
  // 상세 페이지와 같은 query key를 써서 캐시를 함께 사용해요.
  const favorites = favoritesQuery.data ?? [];
  const movieQueries = useQueries({
    queries: favorites.map((favorite) => ({
      queryKey: ["movies", "detail", favorite.movieId],
      queryFn: () => fetchMovieDetail(favorite.movieId),
      staleTime: 30 * 1000,
    })),
  });

  const me = meQuery.data;

  return (
    <main className="flex flex-col gap-10">
      <section>
        <h1 className="text-2xl font-bold text-gray-900">마이페이지</h1>
        {meQuery.isLoading ? (
          <div className="mt-4 h-20 animate-pulse rounded-lg bg-gray-100" />
        ) : me ? (
          <dl className="mt-4 grid grid-cols-[80px_1fr] gap-y-2 rounded-lg border border-gray-200 p-5 text-sm">
            <dt className="text-gray-500">닉네임</dt>
            <dd className="font-semibold text-gray-900">{me.nickname}</dd>
            <dt className="text-gray-500">이메일</dt>
            <dd className="text-gray-900">{me.email}</dd>
            <dt className="text-gray-500">가입일</dt>
            <dd className="text-gray-900">{me.createdAt.slice(0, 10)}</dd>
          </dl>
        ) : (
          <p className="mt-4 text-sm text-gray-500">내 정보를 불러오지 못했어요.</p>
        )}
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900">
          즐겨찾기 {favoritesQuery.isSuccess && `(${favorites.length})`}
        </h2>
        {favoritesQuery.isLoading ? (
          <p className="mt-4 text-sm text-gray-500">즐겨찾기를 불러오는 중이에요.</p>
        ) : favoritesQuery.isError ? (
          <p className="mt-4 text-sm text-gray-500">즐겨찾기를 불러오지 못했어요.</p>
        ) : favorites.length === 0 ? (
          <p className="mt-4 text-sm text-gray-500">
            아직 즐겨찾기한 영화가 없어요.
          </p>
        ) : (
          <ul className="mt-4 grid grid-cols-5 gap-5">
            {favorites.map((favorite, index) => {
              const movie = movieQueries[index]?.data;
              const posterUrl = movie ? getTmdbPosterUrl(movie.poster_path) : null;
              const isRemoving =
                removeFavoriteMutation.isPending &&
                removeFavoriteMutation.variables === favorite.movieId;

              return (
                <li key={favorite.favoriteId}>
                  <Link href={`/movies/${favorite.movieId}`}>
                    {posterUrl ? (
                      <Image
                        className="aspect-[2/3] w-full rounded-lg object-cover"
                        src={posterUrl}
                        alt={movie?.title ?? ""}
                        width={200}
                        height={300}
                        sizes="20vw"
                      />
                    ) : (
                      <div className="flex aspect-[2/3] w-full items-center justify-center rounded-lg bg-gray-200 text-xs text-gray-500">
                        {movie ? "이미지 없음" : "불러오는 중"}
                      </div>
                    )}
                    <p className="mt-2 truncate text-sm font-bold text-gray-900">
                      {movie?.title ?? `영화 #${favorite.movieId}`}
                    </p>
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeFavoriteMutation.mutate(favorite.movieId)}
                    disabled={isRemoving}
                    className="mt-1 text-xs text-gray-400 hover:text-red-500 disabled:opacity-60"
                  >
                    {isRemoving ? "해제 중" : "즐겨찾기 해제"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
