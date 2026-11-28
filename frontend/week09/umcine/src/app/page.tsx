import { MovieListPage } from "../views/movies/movie-list-page";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return <MovieListPage searchParams={searchParams} />;
}
