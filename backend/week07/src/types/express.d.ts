// AuthGuard가 request['memberId']에 값을 담을 수 있도록 Express의 Request 타입을 넓혀줍니다.
// 이 선언이 없으면 strict 모드에서 "memberId 속성이 없다"는 타입 에러가 납니다.
declare global {
  namespace Express {
    interface Request {
      memberId?: number;
    }
  }
}

export {};
