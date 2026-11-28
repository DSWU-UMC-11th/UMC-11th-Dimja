import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { Repository } from 'typeorm';
import { MovieRecordController } from '../src/controller/movie-record.controller';
import { Favorite } from '../src/entity/favorite.entity';
import { Member } from '../src/entity/member.entity';
import { Rating } from '../src/entity/rating.entity';
import { HttpExceptionFilter } from '../src/filter/http-exception.filter';
import { MovieRecordService } from '../src/service/movie-record.service';

// 선택 미션: 영화 기록 저장 중 즐겨찾기 단계에서 실패하면,
// 같은 트랜잭션에서 먼저 저장한 평점까지 되돌아가는지 검증합니다.
describe('영화 기록 API 트랜잭션 (통합 테스트)', () => {
  let app: INestApplication;
  let memberRepository: Repository<Member>;
  let ratingRepository: Repository<Rating>;
  let favoriteRepository: Repository<Favorite>;
  let member: Member;
  let authorization: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqljs',
          autoSave: false,
          entities: [Member, Rating, Favorite],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([Member, Rating, Favorite]),
        JwtModule.register({
          global: true,
          secret: 'test-secret-for-e2e-only',
          signOptions: { expiresIn: 3600 },
        }),
      ],
      controllers: [MovieRecordController],
      providers: [MovieRecordService],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();

    memberRepository = moduleFixture.get(getRepositoryToken(Member));
    ratingRepository = moduleFixture.get(getRepositoryToken(Rating));
    favoriteRepository = moduleFixture.get(getRepositoryToken(Favorite));

    member = await memberRepository.save(
      memberRepository.create({
        email: 'challenger@umc.com',
        password: '$2b$10$abcdefghijklmnopqrstuv',
        nickname: '영화조아',
      }),
    );

    const jwtService = moduleFixture.get(JwtService);
    const token = jwtService.sign({ sub: String(member.memberId), email: member.email });
    authorization = `Bearer ${token}`;
  });

  beforeEach(async () => {
    await ratingRepository.clear();
    await favoriteRepository.clear();
  });

  afterAll(async () => {
    await app.close();
  });

  it('이미 즐겨찾기한 영화에 addToFavorites true로 기록하면 409 FAVORITE409_1을 응답하고 평점도 남기지 않는다', async () => {
    // given: 이 영화를 이미 즐겨찾기해 둔 상황, 평점은 아직 없음
    await favoriteRepository.save(favoriteRepository.create({ member, movieId: 550 }));
    const ratingCountBefore = await ratingRepository.count();

    // when: 평점 + 즐겨찾기를 한 번에 저장하면
    const response = await request(app.getHttpServer())
      .post('/movie-records')
      .set('Authorization', authorization)
      .send({ movieId: 550, score: 5, comment: '또 보고 싶은 영화', addToFavorites: true })
      .expect(409);

    // then: "예외가 났다"에서 멈추지 않고 "데이터가 남지 않았다"까지 확인합니다
    expect(response.body.code).toBe('FAVORITE409_1');
    expect(await ratingRepository.count()).toBe(ratingCountBefore);
    expect(await favoriteRepository.count()).toBe(1); // 원래 있던 즐겨찾기 1개 그대로
  });

  it('즐겨찾기하지 않은 영화에 addToFavorites true로 기록하면 201과 평점·즐겨찾기를 함께 저장한다', async () => {
    const response = await request(app.getHttpServer())
      .post('/movie-records')
      .set('Authorization', authorization)
      .send({ movieId: 550, score: 5, addToFavorites: true })
      .expect(201);

    expect(response.body.code).toBe('COMMON201');
    expect(response.body.result.rating.movieId).toBe(550);
    expect(response.body.result.favorite.movieId).toBe(550);
    expect(await ratingRepository.count()).toBe(1);
    expect(await favoriteRepository.count()).toBe(1);
  });
});
