import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express'; // 데코레이터 시그니처에 쓰는 타입은 import type 이어야 합니다
import { CreateMovieRecordDto } from '../dto/create-movie-record.dto';
import { AuthGuard } from '../guard/auth.guard';
import { MovieRecordService } from '../service/movie-record.service';
import {
  errorExample,
  successExample,
  UNAUTHORIZED_EXAMPLE,
} from '../swagger/api-response.example';
import { BEARER_AUTH } from '../swagger/swagger.config';

@ApiTags('MovieRecord 영화 기록')
@ApiBearerAuth(BEARER_AUTH)
@ApiResponse(UNAUTHORIZED_EXAMPLE)
@Controller('movie-records')
@UseGuards(AuthGuard)
export class MovieRecordController {
  constructor(private readonly movieRecordService: MovieRecordService) {}

  @ApiOperation({
    summary: '영화 기록 저장 (평점 + 즐겨찾기)',
    description:
      'addToFavorites가 true면 평점과 즐겨찾기를 하나의 트랜잭션으로 저장합니다. 하나라도 실패하면 둘 다 저장되지 않습니다.',
  })
  @ApiResponse({
    status: 201,
    description: '저장 성공 (addToFavorites: false면 favorite은 null)',
    ...successExample('COMMON201', '영화 기록을 저장했습니다.', {
      rating: {
        ratingId: 3,
        movieId: 238,
        score: 5,
        comment: '다시 보고 싶은 영화입니다.',
        createdAt: '2026-09-06T21:10:00.000Z',
        updatedAt: '2026-09-06T21:10:00.000Z',
      },
      favorite: {
        favoriteId: 2,
        movieId: 238,
        createdAt: '2026-09-06T21:10:00.000Z',
      },
    }),
  })
  @ApiResponse({
    status: 400,
    description: '입력값 오류 (score 범위, addToFavorites 타입 등)',
    ...errorExample('COMMON400', '별점은 5점 이하여야 합니다.'),
  })
  @ApiResponse({
    status: 409,
    description:
      '이미 평점을 남김(RATING409_1) / 이미 즐겨찾기함(FAVORITE409_1) → 전체 rollback',
    ...errorExample('RATING409_1', '이미 이 영화에 평점을 남기셨습니다.'),
  })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Req() request: Request, @Body() dto: CreateMovieRecordDto) {
    const memberId = request['memberId'] as number;
    const result = await this.movieRecordService.create(memberId, dto);

    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '영화 기록을 저장했습니다.',
      result,
    };
  }
}
