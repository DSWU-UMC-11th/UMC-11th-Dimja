import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isHTTPError } from "ky";
import { getMovieDetail } from "../../api/movies/get-movie-detail";
import { FavoriteButton } from "../../components/movies/favorite-button";
import { RatingSection } from "../../components/movies/rating-section";
import {
  getTmdbBackdropUrl,
  getTmdbPosterUrl,
} from "../../utils/movies/tmdb-image";

interface MovieDetailPageProps {
  params: Promise<{ movieId: string }>;
}

export function parseMovieId(movieId: string) {
  const parsedMovieId = Number(movieId);
  return Number.isInteger(parsedMovieId) && parsedMovieId > 0
    ? parsedMovieId
    : null;
}

// 404면 not-found.tsx를, 그 밖의 오류는 error.tsx를 보여 줘요.
export async function getMovieDetailOrNotFound(movieId: number) {
  try {
    return await getMovieDetail(movieId);
  } catch (error) {
    if (isHTTPError(error) && error.response.status === 404) notFound();
    throw error;
  }
}

export function MovieDetailPage({ params }: MovieDetailPageProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-[1440px] px-20 py-24 text-center text-sm text-gray-500">
          영화 정보를 불러오는 중이에요.
        </main>
      }
    >
      <MovieDetailScreen params={params} />
    </Suspense>
  );
}

async function MovieDetailScreen({ params }: MovieDetailPageProps) {
  const { movieId } = await params;
  const parsedMovieId = parseMovieId(movieId);

  if (parsedMovieId === null) {
    return (
      <main className="mx-auto max-w-[1440px] px-20 py-24 text-center text-sm text-gray-500">
        올바르지 않은 영화 번호예요.
      </main>
    );
  }

  const movie = await getMovieDetailOrNotFound(parsedMovieId);
  const backdropUrl = getTmdbBackdropUrl(movie.backdrop_path);
  const posterUrl = getTmdbPosterUrl(movie.poster_path);

  return (
    <main>
      <section className="relative h-90 overflow-hidden text-white">
        {backdropUrl ? (
          // 부모 영역을 가득 채우는 배경이라 width/height 대신 fill을 사용해요.
          // 첫 화면에 바로 보이는 큰 이미지라서 지연 로딩하지 않고 미리 불러와요.
          <Image
            className="object-cover"
            src={backdropUrl}
            alt=""
            aria-hidden="true"
            fill
            sizes="100vw"
            preload
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-400 text-sm text-gray-100">
            이미지 없음
          </div>
        )}
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-black/20" />
        <div className="relative mx-auto flex h-full max-w-[1440px] flex-col justify-between px-20 py-6">
          <Link href="/" className="flex w-fit items-center gap-1 text-xs">
            <Image
              className="size-4 invert"
              src="/icons/chevron-left.svg"
              alt=""
              width={16}
              height={16}
            />
            영화 목록
          </Link>
          <div>
            <h1 className="text-4xl font-bold">{movie.title}</h1>
            <p className="mt-2 text-sm text-white/80">{movie.original_title}</p>
            <p className="mt-1 text-xs text-white/70">
              {movie.release_date} ·{" "}
              {movie.genres.map((genre) => genre.name).join(", ")} ·{" "}
              {movie.runtime !== null
                ? `${Math.floor(movie.runtime / 60)}시간 ${movie.runtime % 60}분`
                : "상영 시간 정보가 없어요."}
            </p>
            {/* 로그인 상태와 클릭이 필요한 부분만 Client Component예요. */}
            <FavoriteButton movieId={movie.id} />
          </div>
        </div>
      </section>

      <section className="mx-auto flex max-w-[1440px] gap-8 px-20 py-8">
        {posterUrl ? (
          <Image
            className="aspect-[2/3] w-52 shrink-0 self-start rounded-lg object-cover shadow-lg"
            src={posterUrl}
            alt={`${movie.title} 포스터`}
            width={208}
            height={312}
          />
        ) : (
          <div className="flex aspect-[2/3] w-52 shrink-0 items-center justify-center self-start rounded-lg bg-gray-200 text-xs text-gray-500">
            이미지 없음
          </div>
        )}
        <div className="w-full max-w-3xl">
          <h2 className="text-lg font-bold text-gray-900">{movie.tagline}</h2>
          <p className="mt-3 text-sm leading-6 text-gray-600">{movie.overview}</p>
          <RatingSection movieId={movie.id} />
        </div>
      </section>
    </main>
  );
}
