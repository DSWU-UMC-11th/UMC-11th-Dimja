import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express'; // 데코레이터 시그니처에 쓰는 타입은 import type 이어야 합니다
import { RatingService } from '../service/rating.service';
import { CreateRatingDto } from '../dto/create-rating.dto';
import { UpdateRatingDto } from '../dto/update-rating.dto';
import { AuthGuard } from '../guard/auth.guard';
import {
  errorExample,
  RATING_EXAMPLE,
  successExample,
  UNAUTHORIZED_EXAMPLE,
} from '../swagger/api-response.example';
import { BEARER_AUTH } from '../swagger/swagger.config';

// 평점 수정·삭제에 공통으로 붙는 실패 응답입니다.
const RATING_FORBIDDEN_EXAMPLE = {
  status: 403,
  description: '남이 작성한 평점',
  ...errorExample(
    'RATING403_1',
    '본인이 작성한 평점만 수정하거나 삭제할 수 있습니다.',
  ),
};
const RATING_NOT_FOUND_EXAMPLE = {
  status: 404,
  description: '존재하지 않는 평점',
  ...errorExample('RATING404_1', '해당 평점을 찾을 수 없습니다.'),
};

// 공개 API(유저별 평점 조회)와 인증 API가 섞여 있어서,
// 컨트롤러 클래스가 아니라 메서드마다 @ApiBearerAuth를 붙입니다.
@ApiTags('평점')
@Controller()
export class RatingController {
  constructor(private readonly ratingService: RatingService) {}

  // 5주차에 만든 유저별 평점 조회입니다. 공개 API라 AuthGuard를 붙이지 않습니다.
  @ApiOperation({
    summary: '유저별 평점 조회',
    description:
      '토큰 없이 호출할 수 있는 공개 API입니다. 해당 회원의 평점을 최신순으로 반환하고, 없으면 빈 배열 []입니다.',
  })
  @ApiParam({ name: 'memberId', description: '회원 ID', example: 1 })
  @ApiResponse({
    status: 200,
    description: '조회 성공 (평점 배열)',
    schema: { example: [RATING_EXAMPLE] },
  })
  @ApiResponse({
    status: 404,
    description: '존재하지 않는 회원',
    ...errorExample('MEMBER404_1', '해당 회원을 찾을 수 없습니다.'),
  })
  @Get('members/:memberId/ratings')
  getMemberRatings(@Param('memberId', ParseIntPipe) memberId: number) {
    return this.ratingService.getRatingsByMember(memberId);
  }

  // 경로에서 members/:memberId가 사라지고 memberId는 Guard가 담아둔 값을 씁니다
  @ApiOperation({
    summary: '평점 등록',
    description: '🔒 토큰 필요. 토큰의 주인인 회원이 영화 하나에 평점을 남깁니다. 영화당 한 번만 가능합니다.',
  })
  @ApiBearerAuth(BEARER_AUTH)
  @ApiResponse({
    status: 201,
    description: '등록 성공',
    ...successExample('COMMON201', '평점을 등록했습니다.', RATING_EXAMPLE),
  })
  @ApiResponse({
    status: 400,
    description: '입력값 오류 (movieId 양수, score 1~5, 후기 500자 이하)',
    ...errorExample('COMMON400', '별점은 5점 이하여야 합니다.'),
  })
  @ApiResponse(UNAUTHORIZED_EXAMPLE)
  @ApiResponse({
    status: 409,
    description: '이미 이 영화에 평점을 남김',
    ...errorExample('RATING409_1', '이미 이 영화에 평점을 남기셨습니다.'),
  })
  @Post('ratings')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(@Req() request: Request, @Body() dto: CreateRatingDto) {
    const memberId = request['memberId'] as number;

    const result = await this.ratingService.create(memberId, dto);
    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '평점을 등록했습니다.',
      result,
    };
  }

  // 경로에서도 :memberId가 사라지고 Guard가 담아둔 값을 씁니다
  @ApiOperation({
    summary: '평점 수정',
    description: '🔒 토큰 필요. 본인이 작성한 평점의 별점과 후기를 바꿉니다.',
  })
  @ApiBearerAuth(BEARER_AUTH)
  @ApiParam({ name: 'ratingId', description: '평점 ID', example: 1 })
  @ApiResponse({
    status: 200,
    description: '수정 성공',
    ...successExample('COMMON200', '평점을 수정했습니다.', RATING_EXAMPLE),
  })
  @ApiResponse(UNAUTHORIZED_EXAMPLE)
  @ApiResponse(RATING_FORBIDDEN_EXAMPLE)
  @ApiResponse(RATING_NOT_FOUND_EXAMPLE)
  @Patch('ratings/:ratingId')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async update(
    @Req() request: Request,
    @Param('ratingId', ParseIntPipe) ratingId: number,
    @Body() dto: UpdateRatingDto,
  ) {
    const memberId = request['memberId'] as number;

    const result = await this.ratingService.update(memberId, ratingId, dto);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '평점을 수정했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '평점 삭제',
    description: '🔒 토큰 필요. 본인이 작성한 평점을 삭제합니다. 7주차에 응답이 204에서 200으로 바뀌었습니다.',
  })
  @ApiBearerAuth(BEARER_AUTH)
  @ApiParam({ name: 'ratingId', description: '평점 ID', example: 1 })
  @ApiResponse({
    status: 200,
    description: '삭제 성공',
    ...successExample('COMMON200', '평점을 삭제했습니다.', null),
  })
  @ApiResponse(UNAUTHORIZED_EXAMPLE)
  @ApiResponse(RATING_FORBIDDEN_EXAMPLE)
  @ApiResponse(RATING_NOT_FOUND_EXAMPLE)
  @Delete('ratings/:ratingId')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async delete(
    @Req() request: Request,
    @Param('ratingId', ParseIntPipe) ratingId: number,
  ) {
    const memberId = request['memberId'] as number;

    await this.ratingService.delete(memberId, ratingId);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '평점을 삭제했습니다.',
      result: null,
    };
  }
}
