import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Member } from '../entity/member.entity';
import { Rating } from '../entity/rating.entity';
import { ApiException } from '../exception/api.exception';
import { RatingService } from './rating.service';

// 필수 미션: 평점 서비스의 판단(중복 등록, 남의 평점 수정)을 DB 없이 검증합니다.
describe('RatingService', () => {
  let ratingService: RatingService;

  const ratingRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
  };
  const memberRepository = {
    findOneBy: jest.fn(),
  };

  const member = { memberId: 1, nickname: '영화조아' } as Member;
  const otherMember = { memberId: 2, nickname: '남의회원' } as Member;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RatingService,
        { provide: getRepositoryToken(Rating), useValue: ratingRepository },
        { provide: getRepositoryToken(Member), useValue: memberRepository },
      ],
    }).compile();

    ratingService = module.get<RatingService>(RatingService);
  });

  it('같은 영화에 평점을 중복 등록하면 RATING409_1 예외를 던지고 저장하지 않는다', async () => {
    // given: 회원은 존재하고, 같은 영화에 이미 평점을 남긴 상황
    memberRepository.findOneBy.mockResolvedValue(member);
    ratingRepository.findOne.mockResolvedValue({ ratingId: 1, movieId: 550 });

    // when: 같은 영화에 평점을 다시 등록하면
    const result = ratingService.create(1, { movieId: 550, score: 5 });

    // then: 409 RATING409_1 예외가 나고, 저장은 시도조차 하지 않는다
    await expect(result).rejects.toBeInstanceOf(ApiException);
    await expect(result).rejects.toMatchObject({ code: 'RATING409_1' });
    await expect(result).rejects.toMatchObject({ status: 409 });
    expect(ratingRepository.save).not.toHaveBeenCalled();
  });

  it('남이 작성한 평점을 수정하면 RATING403_1 예외를 던지고 저장하지 않는다', async () => {
    // given: 평점은 존재하지만 작성자가 다른 회원(memberId 2)인 상황
    ratingRepository.findOne.mockResolvedValue({
      ratingId: 1,
      movieId: 550,
      score: 5,
      comment: null,
      member: otherMember,
    });

    // when: 회원 1이 그 평점을 수정하려 하면
    const result = ratingService.update(1, 1, { score: 1 });

    // then: 403 RATING403_1 예외가 나고, 저장은 시도조차 하지 않는다
    await expect(result).rejects.toBeInstanceOf(ApiException);
    await expect(result).rejects.toMatchObject({ code: 'RATING403_1' });
    await expect(result).rejects.toMatchObject({ status: 403 });
    expect(ratingRepository.save).not.toHaveBeenCalled();
  });
});
