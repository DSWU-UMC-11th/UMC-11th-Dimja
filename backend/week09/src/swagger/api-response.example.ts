// 공통 응답 형식 { isSuccess, code, message, result }을 Swagger 예시로 만드는 도우미입니다.

export const successExample = (
  code: string,
  message: string,
  result: unknown,
) => ({
  schema: { example: { isSuccess: true, code, message, result } },
});

export const errorExample = (code: string, message: string) => ({
  schema: { example: { isSuccess: false, code, message, result: null } },
});

// 인증이 필요한 API에 공통으로 붙는 401 응답입니다 (AuthGuard가 던짐).
export const UNAUTHORIZED_EXAMPLE = {
  status: 401,
  description:
    '토큰 없음(AUTH401_2) / 유효하지 않음(AUTH401_3) / 만료(AUTH401_4)',
  ...errorExample('AUTH401_2', '로그인이 필요한 요청입니다.'),
};

export const FAVORITE_EXAMPLE = {
  favoriteId: 1,
  movieId: 550,
  createdAt: '2026-09-06T21:00:00.000Z',
};

export const RATING_EXAMPLE = {
  ratingId: 1,
  movieId: 550,
  score: 5,
  comment: '인생 영화입니다.',
  createdAt: '2026-09-13T21:00:00.000Z',
  updatedAt: '2026-09-13T21:00:00.000Z',
};

export const MEMBER_INFO_EXAMPLE = {
  email: 'challenger@umc.com',
  nickname: '영화조아',
  createdAt: '2026-09-13T21:00:00.000Z',
};
