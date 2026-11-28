import Image from "next/image";

// 상호작용이 없어서 Server Component로 둬요.
export function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto flex max-w-[1440px] items-center justify-end gap-2 px-20 py-4 text-[10px] text-gray-400">
        <Image
          className="h-2.5 w-auto"
          src="/images/logos/tmdb-logo.svg"
          alt="TMDB"
          width={77}
          height={10}
        />
        <p>
          This product uses the TMDB API but is not endorsed or certified by{" "}
          <a
            href="https://www.themoviedb.org"
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            TMDB
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
