import { AuthLayout } from "../../components/layout/auth-layout";

// (auth) 폴더는 URL에 나타나지 않는 Route Group이에요.
// 이 폴더 아래 페이지는 모두 AuthLayout의 로그인 검사를 거쳐요.
export default function Layout({ children }: LayoutProps<"/">) {
  return <AuthLayout>{children}</AuthLayout>;
}
