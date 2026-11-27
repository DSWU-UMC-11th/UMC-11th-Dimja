import { apiClient } from "../api-client";
import type { ApiResponse } from "../types";

export interface RatingItem {
  ratingId: number;
  movieId: number;
  score: number;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
}

// 인증이 필요 없는 공개 API라서 apiClient로 요청해요.
export async function getMemberRatings(memberId: number): Promise<RatingItem[]> {
  const response = await apiClient
    .get(`members/${memberId}/ratings`)
    .json<RatingItem[] | ApiResponse<RatingItem[]>>();
  // 공통 응답 형태와 배열을 바로 주는 형태를 모두 처리해요.
  return Array.isArray(response) ? response : response.result;
}
