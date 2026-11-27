import { authApi } from "../auth-api";
import type { ApiResponse } from "../types";
import type { RatingItem } from "./get-member-ratings";

export interface UpdateRatingRequest {
  ratingId: number;
  score: number;
  comment?: string;
}

export function updateRating({ ratingId, ...body }: UpdateRatingRequest) {
  return authApi
    .patch(`ratings/${ratingId}`, { json: body })
    .json<ApiResponse<RatingItem>>();
}
