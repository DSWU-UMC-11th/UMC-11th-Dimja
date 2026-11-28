import ky from "ky";
import type { TmdbMovieDetail } from "./models";

// 브라우저(Client Component)에서 영화 상세가 필요할 때 사용해요.
// TMDB 토큰을 브라우저에 두지 않도록 같은 앱의 Route Handler(/api/movies/[movieId])를 거쳐요.
export function fetchMovieDetail(movieId: number) {
  return ky.get(`/api/movies/${movieId}`).json<TmdbMovieDetail>();
}
