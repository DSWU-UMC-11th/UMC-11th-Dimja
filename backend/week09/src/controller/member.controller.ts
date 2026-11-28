import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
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
import { CreateMemberDto } from '../dto/create-member.dto';
import { MemberUpdateRequestDto } from '../dto/member-update-request.dto';
import { AuthGuard } from '../guard/auth.guard';
import { MemberService } from '../service/member.service';
import {
  errorExample,
  MEMBER_INFO_EXAMPLE,
  successExample,
  UNAUTHORIZED_EXAMPLE,
} from '../swagger/api-response.example';
import { BEARER_AUTH } from '../swagger/swagger.config';

@ApiTags('회원')
@Controller('members')
export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  @ApiOperation({
    summary: '닉네임 중복 확인',
    description: '토큰 없이 호출할 수 있는 공개 API입니다. 사용 가능하면 available: true입니다.',
  })
  @ApiParam({ name: 'nickname', description: '확인할 닉네임', example: '영화조아' })
  @ApiResponse({ status: 200, description: '확인 성공', schema: { example: { available: true } } })
  @Get('nickname/:nickname')
  checkNickname(@Param('nickname') nickname: string) {
    return this.memberService.checkNickname(nickname);
  }

  @ApiOperation({
    summary: '이메일 중복 확인',
    description: '토큰 없이 호출할 수 있는 공개 API입니다. 사용 가능하면 available: true입니다.',
  })
  @ApiParam({ name: 'email', description: '확인할 이메일', example: 'challenger@umc.com' })
  @ApiResponse({ status: 200, description: '확인 성공', schema: { example: { available: true } } })
  @Get('email/:email')
  checkEmail(@Param('email') email: string) {
    return this.memberService.checkEmail(email);
  }

  @ApiOperation({
    summary: '회원가입',
    description:
      '이메일, 비밀번호, 닉네임으로 회원을 등록합니다. 토큰이 없어도 호출할 수 있는 공개 API입니다.',
  })
  @ApiResponse({
    status: 201,
    description: '회원가입 성공',
    ...successExample('COMMON201', '회원가입에 성공했습니다.', {
      memberId: 1,
      email: 'challenger@umc.com',
      nickname: '영화조아',
    }),
  })
  @ApiResponse({
    status: 400,
    description: '입력값 검증 실패 (이메일 형식, 비밀번호 규칙, 닉네임 길이)',
    ...errorExample('COMMON400', '올바른 이메일 형식이 아닙니다.'),
  })
  @ApiResponse({
    status: 409,
    description: '이미 사용 중인 이메일(MEMBER4091) / 닉네임(MEMBER4092)',
    ...errorExample('MEMBER4091', '이미 사용 중인 이메일입니다.'),
  })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async signUp(@Body() dto: CreateMemberDto) {
    const result = await this.memberService.signUp(dto);
    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '회원가입에 성공했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '내 정보 조회',
    description: '🔒 토큰 필요. 토큰의 주인인 회원의 이메일·닉네임·가입일을 조회합니다.',
  })
  @ApiBearerAuth(BEARER_AUTH)
  @ApiResponse({
    status: 200,
    description: '조회 성공',
    ...successExample('COMMON200', '회원 정보를 조회했습니다.', MEMBER_INFO_EXAMPLE),
  })
  @ApiResponse(UNAUTHORIZED_EXAMPLE)
  @ApiResponse({
    status: 404,
    description: '토큰의 회원이 탈퇴 등으로 존재하지 않음',
    ...errorExample('MEMBER404_1', '해당 회원을 찾을 수 없습니다.'),
  })
  @Get('me')
  @UseGuards(AuthGuard) // 이 줄이 없으면 토큰 없이도 호출됩니다
  async getMyInfo(@Req() request: Request) {
    // Guard가 request["memberId"]에 담아둔 값을 꺼냅니다
    const memberId = request['memberId'] as number;

    const result = await this.memberService.getMyInfo(memberId);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '회원 정보를 조회했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '내 정보 수정 (닉네임)',
    description: '🔒 토큰 필요. 토큰의 주인인 회원의 닉네임을 바꿉니다.',
  })
  @ApiBearerAuth(BEARER_AUTH)
  @ApiResponse({
    status: 200,
    description: '수정 성공',
    ...successExample('COMMON200', '회원 정보를 수정했습니다.', MEMBER_INFO_EXAMPLE),
  })
  @ApiResponse({
    status: 400,
    description: '닉네임 길이 오류',
    ...errorExample('COMMON400', '닉네임은 2자 이상 12자 이하여야 합니다.'),
  })
  @ApiResponse(UNAUTHORIZED_EXAMPLE)
  @ApiResponse({
    status: 409,
    description: '다른 회원이 쓰고 있는 닉네임',
    ...errorExample('MEMBER409_1', '이미 사용 중인 닉네임입니다.'),
  })
  @Patch('me')
  @UseGuards(AuthGuard)
  async updateMyInfo(
    @Req() request: Request,
    @Body() dto: MemberUpdateRequestDto,
  ) {
    const memberId = request['memberId'] as number;

    const result = await this.memberService.updateMyInfo(memberId, dto);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '회원 정보를 수정했습니다.',
      result,
    };
  }
}
