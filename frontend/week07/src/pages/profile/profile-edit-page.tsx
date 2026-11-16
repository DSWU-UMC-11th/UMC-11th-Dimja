import { useState, type SubmitEvent } from "react";
import { Link } from "@tanstack/react-router";

// 8주차에서 내 정보 조회 API 응답으로 교체
const PROFILE = {
  email: "example@umc.com",
  nickname: "딤자",
};

export function ProfileEditPage() {
  const [nickname, setNickname] = useState(PROFILE.nickname);

  // 회원가입과 동일한 닉네임 조건 (2~12자)
  const isNicknameValid =
    nickname.trim().length >= 2 && nickname.trim().length <= 12;
  const showNicknameError = nickname.length > 0 && !isNicknameValid;
  const isChanged = nickname.trim() !== PROFILE.nickname;
  const canSubmit = isNicknameValid && isChanged;

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    // 폼 제출 시 페이지 새로고침 방지
    e.preventDefault();
    if (!canSubmit) return;

    // 8주차에서 내 정보 수정 API 요청 추가
  };

  return (
    <main className="flex justify-center px-4 py-16">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full max-w-md flex-col gap-6"
      >
        <h1 className="text-2xl font-bold text-gray-900">내 정보 수정</h1>

        {/* 이메일: 수정 불가 */}
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-semibold">
            이메일
          </label>
          <input
            id="email"
            type="email"
            className="h-11 w-full rounded-md border border-gray-300 bg-gray-100 px-3 text-sm text-gray-500"
            value={PROFILE.email}
            disabled
          />
        </div>

        {/* 닉네임 */}
        <div>
          <label htmlFor="nickname" className="mb-2 block text-sm font-semibold">
            닉네임
          </label>
          <input
            id="nickname"
            type="text"
            placeholder="2~12자로 입력해 주세요"
            className="h-11 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-blue-600"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />
          {showNicknameError && (
            <p className="mt-1 text-xs text-red-500">
              닉네임은 2자 이상 12자 이하로 입력해 주세요.
            </p>
          )}
        </div>

        <div className="flex gap-3">
          <Link
            to="/profile"
            className="flex h-12 flex-1 items-center justify-center rounded-md border border-gray-300 text-sm font-semibold text-gray-700"
          >
            취소
          </Link>
          <button
            type="submit"
            className="h-12 flex-1 rounded-md bg-blue-600 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-300"
            disabled={!canSubmit}
          >
            저장하기
          </button>
        </div>
      </form>
    </main>
  );
}
