import type { Metadata, Viewport } from "next";
import "./globals.css";
import { DemoBar } from "@/components/DemoBar";
import { SITE_TITLE } from "@/lib/demo-data";

export const metadata: Metadata = {
  title: { default: SITE_TITLE, template: `%s | ${SITE_TITLE}` },
  description:
    "繁忙期だけ働き手を入れる農家のための、シフト・人手管理アプリ。作業日の登録、LINEで送る募集リンク、ログインなしの参加回答、当日の作業指示、実績の集計までを試せるポートフォリオ作品です。",
};

export const viewport: Viewport = {
  themeColor: "#2f6b3a",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <DemoBar />
        {children}
      </body>
    </html>
  );
}
