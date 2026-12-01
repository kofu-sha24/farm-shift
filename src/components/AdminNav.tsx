"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FARM_NAME } from "@/lib/demo-data";

const TABS: [string, string][] = [
  ["/admin", "ホーム"],
  ["/admin/days", "作業日"],
  ["/admin/workers", "働き手"],
  ["/admin/records", "実績・集計"],
];

export function AdminNav() {
  const path = usePathname();
  const active = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));
  return (
    <header className="bg-primary text-on-primary">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 pt-3">
        <Link href="/admin" className="font-bold">
          {FARM_NAME}
          <span className="ml-2 text-sm font-normal">経営者の画面</span>
        </Link>
        <Link href="/" className="text-sm underline">
          はじめに
        </Link>
      </div>
      <nav className="mx-auto flex max-w-3xl px-2" aria-label="メニュー">
        {TABS.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            aria-current={active(href) ? "page" : undefined}
            className={`flex min-h-12 flex-1 items-center justify-center border-b-4 px-1 text-[15px] ${
              active(href) ? "border-white font-bold" : "border-transparent text-white/80 hover:text-white"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
