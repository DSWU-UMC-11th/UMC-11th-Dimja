import "server-only";

// TMDB 토큰은 서버에서만 사용해요.
// NEXT_PUBLIC_ 접두사가 없으므로 브라우저로 보내는 코드에 포함되지 않아요.
const tmdbApiBaseUrl = process.env.TMDB_API_BASE_URL;
const tmdbAccessToken = process.env.TMDB_ACCESS_TOKEN;

if (!tmdbApiBaseUrl || !tmdbAccessToken) {
  throw new Error("TMDB 환경 변수가 필요해요.");
}

export const serverEnv = {
  tmdbApiBaseUrl,
  tmdbAccessToken,
};
