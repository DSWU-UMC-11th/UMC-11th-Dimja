import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

// 각 API의 @ApiBearerAuth(BEARER_AUTH)와 같은 이름을 써야 자물쇠 버튼과 API가 연결됩니다.
export const BEARER_AUTH = 'bearerAuth';

export function setupSwagger(app: INestApplication): void {
  // 문서의 표지에 해당하는 정보입니다.
  const config = new DocumentBuilder()
    .setTitle('영화 평점 서비스 API')
    .setDescription(
      'UMC 11기 백엔드 워크북에서 만든 회원/평점/즐겨찾기 API 문서입니다.\n\n' +
        '🔒 표시가 있는 API는 `Authorization: Bearer {accessToken}` 헤더가 필요합니다.\n' +
        '1. `POST /auth/login`으로 accessToken 발급\n' +
        '2. 오른쪽 위 **Authorize** 버튼에 토큰만 붙여넣기 (Bearer는 자동으로 붙음)',
    )
    .setVersion('v1')
    // 자물쇠 버튼(Authorize)에 쓸 인증 방식을 등록합니다.
    // 여기서는 "이런 인증 방식이 있다"고 선언만 하고, 어느 API에 필요한지는 컨트롤러에서 지정합니다.
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      BEARER_AUTH,
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  // 문서 화면: http://localhost:3000/swagger-ui
  // 화면이 읽어가는 JSON: http://localhost:3000/swagger-ui-json
  SwaggerModule.setup('swagger-ui', app, document, {
    swaggerOptions: { persistAuthorization: true }, // 새로고침해도 토큰 유지
  });
}
