"use client"; // 로그인 여부를 localStorage에서 읽고, 경로에 따라 메뉴를 표시해요.

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../../stores/auth-store";
import { cn } from "../../utils/cn";

const navLinkClass =
  "rounded-md px-3 py-2 text-sm text-gray-600 hover:bg-gray-100";
const activeNavLinkClass = "bg-gray-100 font-semibold text-gray-900";

const NAV_ITEMS = [
  { href: "/my", label: "마이페이지" },
  { href: "/my/edit", label: "내 정보 수정" },
];

export function AuthLayout({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const accessToken = useAuthStore((state) => state.accessToken);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  // 로그아웃으로 토큰을 지울 때는 로그인 페이지로 보내지 않아요.
  const isLoggingOutRef = useRef(false);
  // 개발 모드(Strict Mode)에서 effect가 두 번 실행돼도 알림은 한 번만 띄워요.
  const hasRedirectedRef = useRef(false);

  // TanStack Router의 beforeLoad 대신, 브라우저에서 토큰을 읽은 뒤 검사해요.
  // 페이지를 보는 중에 401로 토큰이 지워져도 로그인 페이지로 보내요.
  useEffect(() => {
    if (!hasHydrated || accessToken || isLoggingOutRef.current) return;
    if (hasRedirectedRef.current) return;

    hasRedirectedRef.current = true;
    alert("로그인 후 이용할 수 있어요.");
    router.replace("/login");
  }, [hasHydrated, accessToken, router]);

  if (!hasHydrated || !accessToken) {
    return (
      <div className="mx-auto max-w-[1440px] px-20 py-12">
        <div className="h-32 animate-pulse rounded-lg bg-gray-100" />
      </div>
    );
  }

  const handleLogout = () => {
    isLoggingOutRef.current = true;
    router.push("/");
    setAccessToken(null);
    // 다른 계정으로 로그인했을 때 이전 회원의 데이터가 보이지 않도록 캐시를 비워요.
    queryClient.clear();
  };

  return (
    <div className="mx-auto flex max-w-[1440px] gap-10 px-20 py-12">
      <nav className="flex w-40 shrink-0 flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              navLinkClass,
              pathname === item.href && activeNavLinkClass,
            )}
            aria-current={pathname === item.href ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
        <button
          type="button"
          onClick={handleLogout}
          className="mt-4 rounded-md px-3 py-2 text-left text-sm text-red-500 hover:bg-red-50"
        >
          로그아웃
        </button>
      </nav>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
