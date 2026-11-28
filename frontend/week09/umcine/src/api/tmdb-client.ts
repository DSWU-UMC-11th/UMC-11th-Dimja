import "server-only";
import ky from "ky";
import { serverEnv } from "../config/server-env";

// Server Component와 Route Handler에서만 TMDB에 요청해요.
export const tmdbClient = ky.create({
  baseUrl: `${serverEnv.tmdbApiBaseUrl}/`,
  headers: {
    Authorization: `Bearer ${serverEnv.tmdbAccessToken}`,
  },
});
