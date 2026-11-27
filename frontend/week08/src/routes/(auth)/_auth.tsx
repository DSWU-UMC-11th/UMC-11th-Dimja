import { createFileRoute, redirect } from "@tanstack/react-router";
import { AuthLayout } from "../../components/layout/auth-layout";
import { useAuthStore } from "../../stores/auth-store";

// (auth) 폴더는 경로에 나타나지 않는 Route Group이고,
// _auth는 경로를 추가하지 않는 Layout Route예요.
// 이 폴더 아래 페이지는 모두 로그인 후에만 열 수 있어요.
export const Route = createFileRoute("/(auth)/_auth")({
  beforeLoad: () => {
    if (!useAuthStore.getState().accessToken) {
      alert("로그인 후 이용할 수 있어요.");
      throw redirect({ to: "/login" });
    }
  },
  component: AuthLayout,
});
