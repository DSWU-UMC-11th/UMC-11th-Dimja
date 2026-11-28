import Image from "next/image";
import Link from "next/link";
import { cn } from "../../utils/cn";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
}

const arrowClass = "flex size-8 items-center justify-center rounded-md";

// 페이지 이동은 Link로 충분해서 Server Component로 둬요.
export default function Pagination({ currentPage, totalPages }: PaginationProps) {
  const startPage = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
  const endPage = Math.min(totalPages, startPage + 4);
  const pages = Array.from(
    { length: endPage - startPage + 1 },
    (_, index) => startPage + index,
  );

  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= totalPages;

  return (
    <nav
      className="mt-10 flex items-center justify-center gap-2"
      aria-label="페이지 이동"
    >
      {/* next/link에는 disabled가 없어서, 이동할 수 없을 때는 span으로 표시해요. */}
      {isFirstPage ? (
        <span className={cn(arrowClass, "opacity-30")} aria-label="이전 페이지" aria-disabled="true">
          <Image className="size-4" src="/icons/chevron-left.svg" alt="" width={16} height={16} />
        </span>
      ) : (
        <Link href={`/?page=${currentPage - 1}`} className={arrowClass} aria-label="이전 페이지">
          <Image className="size-4" src="/icons/chevron-left.svg" alt="" width={16} height={16} />
        </Link>
      )}

      {pages.map((page) => (
        <Link
          key={page}
          href={`/?page=${page}`}
          className={cn(
            "flex size-8 items-center justify-center rounded-md text-xs", // 공통
            page === currentPage
              ? "bg-gray-900 font-bold text-white" // 현재 페이지
              : "text-gray-500", // 나머지
          )}
          aria-current={page === currentPage ? "page" : undefined}
        >
          {page}
        </Link>
      ))}

      {isLastPage ? (
        <span className={cn(arrowClass, "opacity-30")} aria-label="다음 페이지" aria-disabled="true">
          <Image className="size-4" src="/icons/chevron-right.svg" alt="" width={16} height={16} />
        </span>
      ) : (
        <Link href={`/?page=${currentPage + 1}`} className={arrowClass} aria-label="다음 페이지">
          <Image className="size-4" src="/icons/chevron-right.svg" alt="" width={16} height={16} />
        </Link>
      )}
    </nav>
  );
}
