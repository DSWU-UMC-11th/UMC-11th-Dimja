import { useState, type SubmitEvent } from "react";
import { Link } from "@tanstack/react-router";

// 이메일 형식 검사 (회원가입과 동일)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEFAULT_FORM = {
  email: "",
  password: "",
};

type FormKey = keyof typeof DEFAULT_FORM;

export function LoginPage() {
  const [form, setForm] = useState(DEFAULT_FORM);

  const isEmailValid = EMAIL_REGEX.test(form.email.trim());
  const isPasswordFilled = form.password.length > 0;
  const showEmailError = form.email.length > 0 && !isEmailValid;
  const canSubmit = isEmailValid && isPasswordFilled;

  const handleChangeField = (key: FormKey, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    // 폼 제출 시 페이지 새로고침 방지
    e.preventDefault();
    if (!canSubmit) return;

    // 8주차에서 로그인 API 요청 추가
  };

  return (
    <main className="flex justify-center px-4 py-16">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full max-w-md flex-col gap-6"
      >
        <h1 className="text-2xl font-bold text-gray-900">로그인</h1>

        {/* 이메일 */}
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-semibold">
            이메일
          </label>
          <div className="flex h-11 items-center gap-2 rounded-md border border-gray-300 px-3 focus-within:border-blue-600">
            <img className="size-5 opacity-50" src="/icons/mail.svg" alt="" />
            <input
              id="email"
              type="email"
              placeholder="example@umc.com"
              className="h-full w-full text-sm outline-none"
              value={form.email}
              onChange={(e) => handleChangeField("email", e.target.value)}
            />
          </div>
          {showEmailError && (
            <p className="mt-1 text-xs text-red-500">
              올바른 이메일 형식이 아니에요.
            </p>
          )}
        </div>

        {/* 비밀번호 */}
        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-semibold">
            비밀번호
          </label>
          <div className="flex h-11 items-center gap-2 rounded-md border border-gray-300 px-3 focus-within:border-blue-600">
            <img className="size-5 opacity-50" src="/icons/lock.svg" alt="" />
            <input
              id="password"
              type="password"
              placeholder="비밀번호를 입력해 주세요"
              className="h-full w-full text-sm outline-none"
              value={form.password}
              onChange={(e) => handleChangeField("password", e.target.value)}
            />
          </div>
        </div>

        <button
          type="submit"
          className="h-12 rounded-md bg-blue-600 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-300"
          disabled={!canSubmit}
        >
          로그인
        </button>

        <p className="text-center text-xs text-gray-600">
          아직 계정이 없으신가요?{" "}
          <Link to="/signup" className="font-semibold text-blue-600">
            회원가입
          </Link>
        </p>
      </form>
    </main>
  );
}
