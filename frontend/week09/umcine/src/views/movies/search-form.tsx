"use client"; // 입력 상태와 제출 이벤트를 처리해요.

import { useState, type SubmitEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

interface SearchFormProps {
  initialQuery: string;
}

export function SearchForm({ initialQuery }: SearchFormProps) {
  const router = useRouter();
  const [searchText, setSearchText] = useState(initialQuery);
  const hasQuery = initialQuery.trim().length > 0;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextQuery = searchText.trim();
    router.push(
      nextQuery ? `/search?${new URLSearchParams({ query: nextQuery })}` : "/search",
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 flex items-center gap-3 rounded-lg border border-gray-300 bg-white py-2 pr-2 pl-4"
    >
      <Image className="size-4" src="/icons/search.svg" alt="" width={16} height={16} />
      <input
        aria-label="검색어"
        placeholder="예: 스파이더맨"
        className="flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
        value={searchText}
        onChange={(event) => setSearchText(event.target.value)}
      />
      {searchText && (
        <button
          type="button"
          aria-label="검색어 지우기"
          onClick={() => setSearchText("")}
        >
          <Image className="size-4" src="/icons/close.svg" alt="" width={16} height={16} />
        </button>
      )}
      <button
        type="submit"
        className="rounded-md bg-gray-900 px-4 py-2 text-xs font-semibold text-white"
      >
        {hasQuery ? "다시 검색" : "검색"}
      </button>
    </form>
  );
}
