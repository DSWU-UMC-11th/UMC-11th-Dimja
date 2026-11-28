import Image from "next/image";
import Link from "next/link";
import type { MovieCardItem } from "../../utils/movies/to-movie-card-item";
import { BookmarkButton } from "../bookmark-button";

interface MovieCardProps {
  movie: MovieCardItem;
}

// 카드 자체는 Server Component이고, 클릭이 필요한 BookmarkButton만 Client Component예요.
export default function MovieCard({ movie }: MovieCardProps) {
  const href = `/movies/${movie.id}`;

  return (
    <article className="text-left">
      <div className="relative">
        <Link href={href}>
          {movie.posterUrl ? (
            <Image
              className="aspect-[240/272] w-full rounded-lg object-cover"
              src={movie.posterUrl}
              alt={movie.title}
              width={240}
              height={272}
              // 화면 너비별로 그리드 열 수가 달라서 카드가 차지하는 너비를 알려 줘요.
              sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            />
          ) : (
            <div className="flex aspect-[240/272] w-full items-center justify-center rounded-lg bg-gray-200 text-xs text-gray-500">
              이미지 없음
            </div>
          )}
        </Link>
        <BookmarkButton movieId={movie.id} className="absolute top-2 right-2" />
      </div>
      <h3 className="mt-2 text-sm font-bold text-gray-900">
        <Link href={href}>{movie.title}</Link>
      </h3>
      <p className="mt-0.5 text-xs text-gray-400">{movie.releaseDate}</p>
    </article>
  );
}
