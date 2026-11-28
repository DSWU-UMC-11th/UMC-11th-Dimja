"use client"; // error.tsx는 Client Component여야 해요.

import { useEffect } from "react";

interface ErrorPageProps {
  error: unknown;
  retry: () => void;
}

// 서버에서 데이터를 불러오다 실패하면 이 화면을 보여 줘요.
// 기존 TanStack Query의 refetch 대신 retry()로 해당 구간을 다시 요청해요.
export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex max-w-[1440px] flex-col items-center gap-3 px-20 py-24 text-sm text-gray-500">
      <p className="text-red-500">데이터를 불러오지 못했어요.</p>
      <button
        type="button"
        onClick={() => retry()}
        className="rounded-md bg-gray-900 px-4 py-2 text-xs font-semibold text-white"
      >
        다시 시도
      </button>
    </main>
  );
}
