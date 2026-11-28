// 브라우저에서도 사용하는 값이라 NEXT_PUBLIC_ 접두사를 붙여요.
// NEXT_PUBLIC_ 값은 빌드할 때 코드에 그대로 들어가므로 비밀 값은 넣지 않아요.
export const env = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "",
};
