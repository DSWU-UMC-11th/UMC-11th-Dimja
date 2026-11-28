import type { Metadata } from "next";
import { getTmdbPosterUrl } from "../../../utils/movies/tmdb-image";
import {
  getMovieDetailOrNotFound,
  MovieDetailPage,
  parseMovieId,
} from "../../../views/movies/movie-detail-page";

// 영화마다 제목, 설명, 공유 이미지가 달라서 generateMetadata로 만들어요.
export async function generateMetadata({
  params,
}: PageProps<"/movies/[movieId]">): Promise<Metadata> {
  const parsedMovieId = parseMovieId((await params).movieId);
  if (parsedMovieId === null) return { title: "올바르지 않은 영화 번호" };

  const movie = await getMovieDetailOrNotFound(parsedMovieId);
  const posterUrl = getTmdbPosterUrl(movie.poster_path);
  const description = movie.overview || `${movie.title} 상세 정보`;

  return {
    title: movie.title,
    description,
    openGraph: {
      title: movie.title,
      description,
      images: posterUrl ? [posterUrl] : undefined,
    },
  };
}

export default function Page({ params }: PageProps<"/movies/[movieId]">) {
  return <MovieDetailPage params={params} />;
}
