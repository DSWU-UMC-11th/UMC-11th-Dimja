import { isHTTPError } from "ky";
import { getMovieDetail } from "../../../../api/movies/get-movie-detail";

// 브라우저(마이페이지)에서 영화 상세가 필요할 때 거치는 Route Handler예요.
// TMDB 토큰은 서버에만 두고, 브라우저에는 영화 정보만 전달해요.
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/movies/[movieId]">,
) {
  const movieId = Number((await params).movieId);
  if (!Number.isInteger(movieId) || movieId <= 0) {
    return Response.json({ message: "올바르지 않은 영화 번호예요." }, { status: 400 });
  }

  try {
    return Response.json(await getMovieDetail(movieId));
  } catch (error) {
    const status = isHTTPError(error) ? error.response.status : 500;
    return Response.json({ message: "영화 정보를 불러오지 못했어요." }, { status });
  }
}
