import { Link } from "@tanstack/react-router";

// 8주차에서 내 정보 조회 API 응답으로 교체
const PROFILE = {
  email: "example@umc.com",
  nickname: "딤자",
};

export function ProfilePage() {
  return (
    <main className="flex justify-center px-4 py-16">
      <section className="flex w-full max-w-md flex-col gap-6">
        <h1 className="text-2xl font-bold text-gray-900">내 정보</h1>

        <div className="flex items-center gap-4 rounded-md border border-gray-200 p-5">
          <span className="flex size-14 items-center justify-center rounded-full bg-gray-100">
            <img className="size-8 opacity-60" src="/icons/person.svg" alt="" />
          </span>
          <div>
            <p className="text-base font-bold text-gray-900">
              {PROFILE.nickname}
            </p>
            <p className="text-xs text-gray-600">{PROFILE.email}</p>
          </div>
        </div>

        <dl className="flex flex-col gap-4 text-sm">
          <div>
            <dt className="mb-1 font-semibold">이메일</dt>
            <dd className="rounded-md bg-gray-100 px-3 py-3 text-gray-700">
              {PROFILE.email}
            </dd>
          </div>
          <div>
            <dt className="mb-1 font-semibold">닉네임</dt>
            <dd className="rounded-md bg-gray-100 px-3 py-3 text-gray-700">
              {PROFILE.nickname}
            </dd>
          </div>
        </dl>

        <Link
          to="/profile/edit"
          className="flex h-12 items-center justify-center gap-2 rounded-md bg-blue-600 text-sm font-semibold text-white"
        >
          <img className="size-5 invert" src="/icons/edit.svg" alt="" />
          내 정보 수정
        </Link>
      </section>
    </main>
  );
}
