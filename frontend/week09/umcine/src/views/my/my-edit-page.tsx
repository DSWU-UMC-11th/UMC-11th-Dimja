"use client"; // 입력 상태와 로그인 토큰이 필요한 API를 사용해요.

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getMe } from "../../api/members/me";
import { useUpdateMeMutation } from "../../hooks/use-update-me-mutation";

const inputClass =
  "h-11 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-blue-600";

export function MyEditPage() {
  const meQuery = useQuery({
    queryKey: ["members", "me"],
    queryFn: getMe,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  return (
    <main className="max-w-md">
      <h1 className="text-2xl font-bold text-gray-900">내 정보 수정</h1>
      {meQuery.isLoading ? (
        <div className="mt-6 h-32 animate-pulse rounded-lg bg-gray-100" />
      ) : meQuery.data ? (
        // 조회가 끝난 뒤 현재 닉네임으로 입력값을 시작해요.
        <MyEditForm initialNickname={meQuery.data.nickname} />
      ) : (
        <p className="mt-6 text-sm text-gray-500">내 정보를 불러오지 못했어요.</p>
      )}
    </main>
  );
}

function MyEditForm({ initialNickname }: { initialNickname: string }) {
  const router = useRouter();
  const [form, setForm] = useState({ nickname: initialNickname });

  // 워크북 3.1 내 정보 수정 코드
  const updateMeMutation = useUpdateMeMutation();
  const nickname = form.nickname.trim();
  const canSubmit =
    nickname.length >= 2 && nickname.length <= 12 && nickname !== initialNickname;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit || updateMeMutation.isPending) return;

    updateMeMutation.mutate(
      { nickname },
      { onSuccess: () => router.push("/my") },
    );
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-6">
      <div>
        <label htmlFor="nickname" className="mb-2 block text-sm font-semibold">
          닉네임
        </label>
        <input
          id="nickname"
          type="text"
          className={inputClass}
          value={form.nickname}
          onChange={(event) => setForm({ nickname: event.target.value })}
        />
        {form.nickname.length > 0 &&
          (nickname.length < 2 || nickname.length > 12) && (
            <p className="mt-1 text-xs text-red-500">
              닉네임은 2자 이상 12자 이하로 입력해 주세요.
            </p>
          )}
      </div>
      <button
        type="submit"
        disabled={!canSubmit || updateMeMutation.isPending}
        className="h-12 rounded-md bg-blue-600 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-300"
      >
        {updateMeMutation.isPending ? "저장 중" : "저장"}
      </button>
    </form>
  );
}
