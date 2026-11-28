"use client"; // 로그인 상태(localStorage)와 TanStack Query를 사용해요.

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getMe } from "../../api/members/me";
import { useAuthStore } from "../../stores/auth-store";

export function Header() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const meQuery = useQuery({
    queryKey: ["members", "me"],
    queryFn: getMe,
    enabled: Boolean(accessToken),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  return (
    <header className="flex h-22 items-center justify-between border-b border-gray-200 bg-white px-20">
      <div className="flex items-center gap-10">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-md bg-gray-900">
            <Image className="size-4 invert" src="/icons/movie.svg" alt="" width={16} height={16} />
          </span>
          <span className="text-lg font-bold text-gray-900">UMCine</span>
        </Link>
        <nav className="flex items-center gap-6 text-xs text-gray-600">
          <Link href="/">영화</Link>
          <Link href="/search">검색</Link>
          <span>내 정보</span>
        </nav>
      </div>
      <div className="flex items-center gap-4">
        <Link href="/search" aria-label="검색">
          <Image className="size-5" src="/icons/search.svg" alt="" width={20} height={20} />
        </Link>
        {/* 서버와 첫 화면에서는 로그인 여부를 알 수 없어서 자리만 표시해요. */}
        {!hasHydrated || (accessToken && meQuery.isLoading) ? (
          <span className="h-10 w-24 animate-pulse rounded-lg bg-gray-200" />
        ) : !accessToken ? (
          <Link
            href="/login"
            className="rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
          >
            로그인
          </Link>
        ) : (
          <Link
            href="/my"
            className="rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
          >
            마이페이지
          </Link>
        )}
      </div>
    </header>
  );
}
