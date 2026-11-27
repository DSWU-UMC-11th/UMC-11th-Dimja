// JWT의 payload(가운데 부분)에서 회원 ID를 꺼내요.
// 서명 검증은 서버가 하고, 화면에서는 어떤 회원의 평점을 조회할지 정하는 데만 사용해요.
export function getMemberIdFromToken(accessToken: string): number | null {
  try {
    const payload = accessToken.split(".")[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(atob(base64)) as {
      sub?: string | number;
      memberId?: string | number;
    };
    const memberId = Number(decoded.memberId ?? decoded.sub);
    return Number.isInteger(memberId) && memberId > 0 ? memberId : null;
  } catch {
    return null;
  }
}
