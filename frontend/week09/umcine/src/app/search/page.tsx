import type { Metadata } from "next";
import { SearchPage } from "../../views/movies/search-page";

export const metadata: Metadata = {
  title: "영화 검색",
  description: "제목으로 영화를 검색해요.",
};

export default function Page({ searchParams }: PageProps<"/search">) {
  return <SearchPage searchParams={searchParams} />;
}
