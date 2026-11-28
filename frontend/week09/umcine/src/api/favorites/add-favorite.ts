import { authApi } from "../auth-api";
import type { ApiResponse } from "../types";
import type { FavoriteItem } from "./get-favorites";

export interface AddFavoriteRequest {
  movieId: number;
}

export function addFavorite(body: AddFavoriteRequest) {
  return authApi
    .post("favorites", { json: body })
    .json<ApiResponse<FavoriteItem>>();
}
