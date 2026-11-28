import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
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
import { CreateFavoriteDto } from '../dto/create-favorite.dto';
import { AuthGuard } from '../guard/auth.guard';
import { FavoriteService } from '../service/favorite.service';
import {
  errorExample,
  FAVORITE_EXAMPLE,
  successExample,
  UNAUTHORIZED_EXAMPLE,
} from '../swagger/api-response.example';
import { BEARER_AUTH } from '../swagger/swagger.config';

@ApiTags('즐겨찾기')
@ApiBearerAuth(BEARER_AUTH) // 이 컨트롤러의 모든 API가 토큰을 요구합니다
@ApiResponse(UNAUTHORIZED_EXAMPLE)
@Controller('favorites')
@UseGuards(AuthGuard) // 클래스에 붙이면 아래 모든 API가 로그인 필수가 됩니다
export class FavoriteController {
  constructor(private readonly favoriteService: FavoriteService) {}

  @ApiOperation({
    summary: '즐겨찾기 등록',
    description:
      '토큰의 주인인 회원이 TMDB 영화 ID 하나를 즐겨찾기에 추가합니다.',
  })
  @ApiResponse({
    status: 201,
    description: '즐겨찾기 등록 성공',
    ...successExample(
      'COMMON201',
      '즐겨찾기를 등록했습니다.',
      FAVORITE_EXAMPLE,
    ),
  })
  @ApiResponse({
    status: 400,
    description: 'movieId 누락·0 이하',
    ...errorExample('COMMON400', '영화 ID는 양수여야 합니다.'),
  })
  @ApiResponse({
    status: 409,
    description: '이미 즐겨찾기한 영화',
    ...errorExample('FAVORITE409_1', '이미 이 영화를 즐겨찾기하셨습니다.'),
  })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Req() request: Request, @Body() dto: CreateFavoriteDto) {
    const memberId = request['memberId'] as number;
    const result = await this.favoriteService.create(memberId, dto);

    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '즐겨찾기를 등록했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '내 즐겨찾기 목록 조회',
    description: '최신 등록 순으로 반환합니다. 없으면 빈 배열 []입니다.',
  })
  @ApiResponse({
    status: 200,
    description: '조회 성공 (빈 목록도 200)',
    ...successExample('COMMON200', '내 즐겨찾기 목록을 조회했습니다.', [
      FAVORITE_EXAMPLE,
    ]),
  })
  @Get()
  @HttpCode(HttpStatus.OK)
  async getMyFavorites(@Req() request: Request) {
    const memberId = request['memberId'] as number;
    const result = await this.favoriteService.getMyFavorites(memberId);

    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '내 즐겨찾기 목록을 조회했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '특정 영화 즐겨찾기 여부 조회',
    description: '즐겨찾기하지 않았어도 오류가 아니라 isFavorite: false입니다.',
  })
  @ApiParam({ name: 'movieId', description: 'TMDB 영화 ID', example: 550 })
  @ApiResponse({
    status: 200,
    description: '조회 성공',
    ...successExample('COMMON200', '즐겨찾기 여부를 조회했습니다.', {
      isFavorite: true,
    }),
  })
  @Get(':movieId')
  @HttpCode(HttpStatus.OK)
  async getStatus(
    @Req() request: Request,
    @Param('movieId', ParseIntPipe) movieId: number,
  ) {
    const memberId = request['memberId'] as number;
    const result = await this.favoriteService.getStatus(memberId, movieId);

    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '즐겨찾기 여부를 조회했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '즐겨찾기 해제',
    description: '토큰의 주인인 회원의 즐겨찾기에서 해당 영화를 뺍니다.',
  })
  @ApiParam({ name: 'movieId', description: 'TMDB 영화 ID', example: 550 })
  @ApiResponse({
    status: 200,
    description: '해제 성공',
    ...successExample('COMMON200', '즐겨찾기를 해제했습니다.', null),
  })
  @ApiResponse({
    status: 404,
    description: '즐겨찾기하지 않은 영화',
    ...errorExample('FAVORITE404_1', '즐겨찾기한 영화를 찾을 수 없습니다.'),
  })
  @Delete(':movieId')
  @HttpCode(HttpStatus.OK)
  async delete(
    @Req() request: Request,
    @Param('movieId', ParseIntPipe) movieId: number,
  ) {
    const memberId = request['memberId'] as number;
    await this.favoriteService.delete(memberId, movieId);

    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '즐겨찾기를 해제했습니다.',
      result: null,
    };
  }
}
