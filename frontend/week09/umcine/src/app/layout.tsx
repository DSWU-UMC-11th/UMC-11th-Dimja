import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Footer } from "../components/layout/footer";
import { Header } from "../components/layout/header";
import { Providers } from "./providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "UMCine", template: "%s | UMCine" },
  description: "인기 영화를 둘러보고 즐겨찾기와 평점을 남기는 UMCine",
  openGraph: {
    siteName: "UMCine",
    title: "UMCine",
    description: "인기 영화를 둘러보고 즐겨찾기와 평점을 남기는 UMCine",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${geistSans.variable} antialiased`}>
      <body className="font-sans">
        <Providers>
          <Header />
          {children}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
