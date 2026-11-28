import { cache } from "react";
import { tmdbClient } from "../tmdb-client";
import type { TmdbMovieDetail } from "./models";

type GetMovieDetailResponse = TmdbMovieDetail;

// generateMetadata와 페이지가 같은 요청 안에서 상세 정보를 함께 쓰도록
// React cache로 감싸 같은 movieId 요청을 한 번만 보내요.
const getMovieDetail = cache((movieId: number) =>
  tmdbClient
    .get(`movie/${movieId}`, {
      searchParams: { language: "ko-KR" },
    })
    .json<GetMovieDetailResponse>(),
);

export { getMovieDetail, type GetMovieDetailResponse };
