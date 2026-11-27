import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

/**
 * AuthGuard가 request.memberId에 담아둔 "로그인한 회원의 id"를 꺼내주는 데코레이터입니다.
 * 컨트롤러에서는 @LoginMember() memberId: number 한 줄이면 됩니다.
 * 반드시 @UseGuards(AuthGuard)가 붙은 메서드에서만 사용해야 값이 채워져 있습니다.
 */
export const LoginMember = createParamDecorator(
  (_data: unknown, context: ExecutionContext): number => {
    const request = context.switchToHttp().getRequest<Request>();
    return request.memberId as number;
  },
);
