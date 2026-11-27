import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMovieRecordDto {
  @ApiProperty({ description: 'TMDB 영화 ID', example: 238 })
  @IsNotEmpty({ message: '영화 ID는 필수입니다.' })
  @IsInt({ message: '영화 ID는 정수여야 합니다.' })
  @IsPositive({ message: '영화 ID는 양수여야 합니다.' })
  movieId: number;

  @ApiProperty({
    description: '별점 (1~5)',
    example: 5,
    minimum: 1,
    maximum: 5,
  })
  @IsNotEmpty({ message: '별점은 필수입니다.' })
  @IsInt({ message: '별점은 정수여야 합니다.' })
  @Min(1, { message: '별점은 1점 이상이어야 합니다.' })
  @Max(5, { message: '별점은 5점 이하여야 합니다.' })
  score: number;

  @ApiPropertyOptional({
    description: '한 줄 후기 (500자 이하)',
    example: '다시 보고 싶은 영화입니다.',
  })
  @IsOptional()
  // ➕ 워크북에는 없지만 7주차 CreateRatingDto와 같은 후기 길이 규칙을 맞춥니다.
  @MaxLength(500, { message: '후기는 500자 이하로 입력해주세요.' })
  comment?: string;

  @ApiProperty({
    description: '즐겨찾기에도 함께 추가할지 여부',
    example: true,
  })
  @IsBoolean({ message: '즐겨찾기 추가 여부는 true 또는 false여야 합니다.' })
  addToFavorites: boolean;
}
