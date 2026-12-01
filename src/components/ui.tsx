"use client";

import Link from "next/link";
import { useState } from "react";

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col gap-2 rounded-xl border border-line bg-surface p-4 ${className}`}>{children}</div>
  );
}

/** 「あと3人」「そろいました」 */
export function ShortChip({ short }: { short: number }) {
  return (
    <span
      className={`shrink-0 whitespace-nowrap rounded-full px-3 py-0.5 text-sm font-bold text-white ${
        short > 0 ? "bg-short" : "bg-primary"
      }`}
    >
      {short > 0 ? `あと${short}人` : "そろいました"}
    </span>
  );
}

/** 必要人数に対する確定人数の棒 */
export function FillBar({ confirmed, need }: { confirmed: number; need: number }) {
  const pct = need > 0 ? Math.min(100, Math.round((confirmed / need) * 100)) : 100;
  const short = confirmed < need;
  return (
    <div className="flex items-center gap-3">
      <div
        className="h-2.5 flex-1 rounded-full bg-track"
        role="meter"
        aria-label="集まった人数"
        aria-valuemin={0}
        aria-valuemax={need}
        aria-valuenow={confirmed}
      >
        <div className={`h-2.5 rounded-full ${short ? "bg-short" : "bg-primary"}`} style={{ width: `${pct}%` }} />
      </div>
      <b className="whitespace-nowrap tabular-nums">
        {confirmed} / {need}人
      </b>
    </div>
  );
}

const btnBase =
  "inline-flex min-h-11 items-center justify-center rounded-lg px-4 py-2.5 text-center font-bold transition-colors disabled:opacity-50";

export const btn = {
  main: `${btnBase} bg-primary text-on-primary hover:bg-primary-dark`,
  sub: `${btnBase} border-2 border-muted bg-surface hover:bg-track`,
  line: `${btnBase} bg-line-app text-line-app-ink hover:brightness-95`,
  danger: `${btnBase} border-2 border-short bg-surface text-short hover:bg-short-bg`,
};

export function ButtonLink({
  href,
  children,
  variant = "main",
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  variant?: keyof typeof btn;
  className?: string;
}) {
  return (
    <Link href={href} className={`${btn[variant]} ${className}`}>
      {children}
    </Link>
  );
}

/** 文章をコピーするボタン。コピーできない環境では、手でコピーするよう案内する */
export function CopyButton({
  text,
  label = "コピー",
  variant = "sub",
  className = "",
}: {
  text: string;
  label?: string;
  variant?: keyof typeof btn;
  className?: string;
}) {
  const [state, setState] = useState<"idle" | "ok" | "ng">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("ok");
    } catch {
      setState("ng");
    }
    setTimeout(() => setState("idle"), 2500);
  }
  return (
    <button type="button" onClick={copy} className={`${btn[variant]} ${className}`} aria-live="polite">
      {state === "ok" ? "コピーしました" : state === "ng" ? "コピーできませんでした。手で選んでコピーしてください" : label}
    </button>
  );
}

export function Notice({ children, tone = "ok" }: { children: React.ReactNode; tone?: "ok" | "short" }) {
  return (
    <div
      role="status"
      className={`rounded-lg border px-3 py-2.5 text-[15px] ${
        tone === "short" ? "border-short bg-short-bg text-short-ink" : "border-primary bg-ok-bg text-ok-ink"
      }`}
    >
      {children}
    </div>
  );
}

export const inputCls =
  "min-h-11 w-full rounded-lg border border-muted bg-surface px-3 py-2 text-foreground focus:outline-2 focus:outline-primary";

export function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="text-sm text-muted">
        {label}
      </label>
      {children}
    </div>
  );
}
