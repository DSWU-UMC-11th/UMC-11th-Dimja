import { createFileRoute } from "@tanstack/react-router";

// 필수 미션(로그인 전용 폴더)에서 교체할 임시 페이지
export const Route = createFileRoute("/my")({
  component: () => <main className="px-20 py-16">마이페이지</main>,
});
