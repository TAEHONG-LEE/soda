import type { Metadata, Viewport } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/components/providers/session-provider";
import { Header } from "@/components/layout/header";
import { BottomNav } from "@/components/layout/bottom-nav";

const notoSansKR = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-sans-kr",
});

export const metadata: Metadata = {
  title: "대나무숲 - 익명 감정 해소 커뮤니티",
  description:
    "익명으로 자신의 감정, 경험, 흑역사를 털어놓고 서로 공감하며 해소할 수 있는 커뮤니티",
  keywords: ["대나무숲", "익명", "커뮤니티", "감정해소", "흑역사", "공감"],
  authors: [{ name: "SODA Team" }],
  openGraph: {
    title: "대나무숲 - 익명 감정 해소 커뮤니티",
    description: "익명으로 솔직하게 이야기하는 공간",
    type: "website",
    locale: "ko_KR",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body
        className={`${notoSansKR.variable} font-sans antialiased bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100`}
      >
        <SessionProvider>
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 pb-20 sm:pb-0">{children}</main>
            <BottomNav />
          </div>
        </SessionProvider>
      </body>
    </html>
  );
}
