import Link from "next/link";

export default function MovieNotFound() {
  return (
    <main className="mx-auto flex max-w-[1440px] flex-col items-center gap-3 px-20 py-24 text-sm text-gray-500">
      <p>영화를 찾을 수 없어요.</p>
      <Link href="/" className="font-semibold text-blue-600">
        영화 목록으로
      </Link>
    </main>
  );
}
