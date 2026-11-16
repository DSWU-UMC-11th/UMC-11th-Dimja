import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiException } from '../exception/api.exception';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const status = exception.getStatus();
    const body = exception.getResponse();

    const parsed = HttpExceptionFilter.parse(body);

    // ApiException이면 우리가 붙인 코드를,
    // 6주차처럼 { code, message }로 던졌다면 그 code를, 둘 다 아니면 COMMON + 상태코드를 씁니다.
    const code =
      exception instanceof ApiException
        ? exception.code
        : (parsed.code ?? 'COMMON' + status);
    const message = parsed.message;

    response.status(status).json({
      isSuccess: false,
      code,
      message: Array.isArray(message) ? message[0] : message,
      result: null,
    });
  }

  private static parse(body: string | object): {
    code?: string;
    message: string | string[];
  } {
    if (typeof body === 'string') {
      return { message: body };
    }
    return body as { code?: string; message: string | string[] };
  }
}
