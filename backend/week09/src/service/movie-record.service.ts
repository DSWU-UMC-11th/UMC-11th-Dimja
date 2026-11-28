import { HttpStatus, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateMovieRecordDto } from '../dto/create-movie-record.dto';
import { FavoriteResponseDto } from '../dto/favorite-response.dto';
import { MovieRecordResponseDto } from '../dto/movie-record-response.dto';
import { RatingResponseDto } from '../dto/rating-response.dto';
import { Favorite } from '../entity/favorite.entity';
import { Member } from '../entity/member.entity';
import { Rating } from '../entity/rating.entity';
import { ApiException } from '../exception/api.exception';

@Injectable()
export class MovieRecordService {
  constructor(private readonly dataSource: DataSource) {}

  /**
   * 평점과 즐겨찾기를 하나의 트랜잭션으로 저장합니다.
   * 콜백이 정상적으로 끝나면 commit, 중간에 예외가 나면 앞선 저장까지 rollback됩니다.
   */
  async create(
    memberId: number,
    dto: CreateMovieRecordDto,
  ): Promise<MovieRecordResponseDto> {
    return this.dataSource.transaction(async (manager) => {
      // 이 콜백 안에서는 manager가 만든 Repository만 사용해야 합니다.
      const memberRepository = manager.getRepository(Member);
      const ratingRepository = manager.getRepository(Rating);
      const favoriteRepository = manager.getRepository(Favorite);

      const member = await memberRepository.findOneBy({ memberId });
      if (!member) {
        throw new ApiException(
          HttpStatus.NOT_FOUND,
          'MEMBER404_1',
          '해당 회원을 찾을 수 없습니다.',
        );
      }

      const existingRating = await ratingRepository.findOne({
        where: { member: { memberId }, movieId: dto.movieId },
      });
      if (existingRating) {
        throw new ApiException(
          HttpStatus.CONFLICT,
          'RATING409_1',
          '이미 이 영화에 평점을 남기셨습니다.',
        );
      }

      const savedRating = await ratingRepository.save(
        ratingRepository.create({
          member,
          movieId: dto.movieId,
          score: dto.score,
          comment: dto.comment ?? null,
        }),
      );

      let favoriteResponse: FavoriteResponseDto | null = null;
      if (dto.addToFavorites) {
        // 🔧 9주차: 즐겨찾기 중복 검사를 평점 저장 "뒤"로 옮겼습니다.
        // 평점이 이미 저장된 뒤에 실패해야 트랜잭션 rollback이 실제로 평점을 되돌리는지 확인할 수 있습니다.
        const existingFavorite = await favoriteRepository.findOne({
          where: { member: { memberId }, movieId: dto.movieId },
        });
        if (existingFavorite) {
          throw new ApiException(
            HttpStatus.CONFLICT,
            'FAVORITE409_1',
            '이미 이 영화를 즐겨찾기하셨습니다.',
          );
        }

        const savedFavorite = await favoriteRepository.save(
          favoriteRepository.create({ member, movieId: dto.movieId }),
        );
        favoriteResponse = FavoriteResponseDto.from(savedFavorite);
      }

      return MovieRecordResponseDto.of(
        RatingResponseDto.from(savedRating),
        favoriteResponse,
      );
    });
  }
}
