import { useQueryClient } from "@tanstack/react-query";
import { Link, Navigate, Outlet, useNavigate } from "@tanstack/react-router";
import { useAuthStore } from "../../stores/auth-store";

const navLinkClass =
  "rounded-md px-3 py-2 text-sm text-gray-600 hover:bg-gray-100";

export function AuthLayout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);
  const setAccessToken = useAuthStore((state) => state.setAccessToken);

  // 페이지를 보는 중에 401로 토큰이 지워지면 로그인 페이지로 보내요.
  if (!accessToken) {
    return <Navigate to="/login" />;
  }

  const handleLogout = async () => {
    await navigate({ to: "/" });
    setAccessToken(null);
    // 다른 계정으로 로그인했을 때 이전 회원의 데이터가 보이지 않도록 캐시를 비워요.
    queryClient.clear();
  };

  return (
    <div className="mx-auto flex max-w-[1440px] gap-10 px-20 py-12">
      <nav className="flex w-40 shrink-0 flex-col gap-1">
        <Link
          to="/my"
          activeOptions={{ exact: true }}
          className={navLinkClass}
          activeProps={{ className: "bg-gray-100 font-semibold text-gray-900" }}
        >
          마이페이지
        </Link>
        <Link
          to="/my/edit"
          className={navLinkClass}
          activeProps={{ className: "bg-gray-100 font-semibold text-gray-900" }}
        >
          내 정보 수정
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-4 rounded-md px-3 py-2 text-left text-sm text-red-500 hover:bg-red-50"
        >
          로그아웃
        </button>
      </nav>
      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}
