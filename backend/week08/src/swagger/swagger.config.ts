import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

// @ApiBearerAuth(BEARER_AUTH)와 같은 이름을 써야 자물쇠 버튼과 API가 연결됩니다.
export const BEARER_AUTH = 'access-token';

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('UMCine API')
    .setDescription(
      '🔒 표시가 있는 API는 `Authorization: Bearer {accessToken}` 헤더가 필요합니다.\n\n' +
        '1. `POST /auth/login`으로 accessToken 발급\n' +
        '2. 오른쪽 위 **Authorize** 버튼에 토큰만 붙여넣기 (Bearer는 자동으로 붙음)',
    )
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      BEARER_AUTH,
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document, {
    swaggerOptions: { persistAuthorization: true }, // 새로고침해도 토큰 유지
  });
}
