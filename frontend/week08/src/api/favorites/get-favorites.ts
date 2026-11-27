import { authApi } from "../auth-api";
import type { ApiResponse } from "../types";

export interface FavoriteItem {
  favoriteId: number;
  movieId: number;
  createdAt: string;
}

export async function getFavorites(): Promise<FavoriteItem[]> {
  const response = await authApi
    .get("favorites")
    .json<ApiResponse<FavoriteItem[]>>();
  return response.result;
}
