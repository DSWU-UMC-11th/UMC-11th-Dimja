"use client"; // 입력 상태, 제출 이벤트, localStorage의 로그인 상태를 사용해요.

import { useEffect, useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { useLoginMutation } from "../../hooks/use-login-mutation";
import { useAuthStore } from "../../stores/auth-store";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEFAULT_FORM = { email: "", password: "" };

const inputClass =
  "h-11 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-blue-600 disabled:bg-gray-100";

export function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState(DEFAULT_FORM);
  const accessToken = useAuthStore((state) => state.accessToken);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  // TanStack Router의 beforeLoad 대신, 이미 로그인했다면 홈으로 보내요.
  useEffect(() => {
    if (hasHydrated && accessToken) router.replace("/");
  }, [hasHydrated, accessToken, router]);

  const loginMutation = useLoginMutation();
  const canSubmit =
    EMAIL_REGEX.test(form.email.trim()) && form.password.length > 0;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit || loginMutation.isPending) return;

    loginMutation.mutate({
      email: form.email.trim(),
      password: form.password,
    });
  };

  return (
    <main className="flex justify-center px-4 py-16">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full max-w-md flex-col gap-6"
      >
        <h1 className="text-2xl font-bold text-gray-900">로그인</h1>

        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-semibold">
            이메일
          </label>
          <input
            id="email"
            type="email"
            placeholder="example@umc.com"
            className={inputClass}
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-semibold">
            비밀번호
          </label>
          <input
            id="password"
            type="password"
            placeholder="비밀번호를 입력해 주세요"
            className={inputClass}
            value={form.password}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, password: e.target.value }))
            }
          />
        </div>

        <button
          type="submit"
          className="h-12 rounded-md bg-blue-600 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-300"
          disabled={!canSubmit || loginMutation.isPending}
        >
          {loginMutation.isPending ? "로그인 중" : "로그인"}
        </button>
      </form>
    </main>
  );
}
