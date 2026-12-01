"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { formatShort } from "@/lib/dates";
import { FARM_NAME } from "@/lib/demo-data";
import { confirmedCount, recruitMessage, relativeLabel, shortage } from "@/lib/farm";
import type { FarmState, WorkDay } from "@/lib/types";
import { btn, ButtonLink, Card, CopyButton, FillBar, ShortChip } from "./ui";

export function DayCard({
  state,
  day,
  today,
  onRecruit,
}: {
  state: FarmState;
  day: WorkDay;
  today: string;
  onRecruit?: () => void;
}) {
  const short = shortage(state, day);
  return (
    <Card className={short > 0 && day.date >= today ? "border-short" : ""}>
      <div className="flex items-start justify-between gap-2">
        <Link href={`/admin/days/${day.id}`} className="font-bold hover:underline">
          <span className="mr-2 text-sm font-normal text-muted">{relativeLabel(today, day.date)}</span>
          {formatShort(day.date)} {day.task}
        </Link>
        <ShortChip short={short} />
      </div>
      <div className="text-sm text-muted">
        {day.start}〜{day.end} / {day.place}
      </div>
      <FillBar confirmed={confirmedCount(state, day.id)} need={day.need} />
      {onRecruit && short > 0 && (
        <button type="button" className={btn.line} onClick={onRecruit}>
          募集する（LINEで送る）
        </button>
      )}
    </Card>
  );
}

/** 募集の文とリンク。LINE に貼って送る */
export function RecruitPanel({ state, day, onClose }: { state: FarmState; day: WorkDay; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [day.id]);
  const url = `${window.location.origin}/j/${day.id}`;
  const message = recruitMessage(FARM_NAME, day, shortage(state, day), url);
  return (
    <div ref={ref} className="scroll-mt-2">
    <Card className="border-2 border-line-app">
      <div className="flex items-center justify-between">
        <b>募集の文（{formatShort(day.date)} {day.task}）</b>
        <button type="button" onClick={onClose} className="min-h-11 px-2 text-sm text-muted underline">
          閉じる
        </button>
      </div>
      <p className="text-sm text-muted">
        この文をLINEのグループや個人に送ります。リンクを開いた人は、名前を入れて「行けます」を押すだけで回答できます。
      </p>
      <textarea readOnly value={message} rows={7} aria-label="募集の文" className="w-full rounded-lg border border-muted bg-background p-2 text-sm" />
      <div className="grid gap-2 sm:grid-cols-3">
        <a
          className={btn.line}
          href={`https://line.me/R/share?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noreferrer"
        >
          LINEで送る
        </a>
        <CopyButton text={message} label="文をコピー" />
        <ButtonLink href={`/j/${day.id}`} variant="sub">
          募集ページを見る
        </ButtonLink>
      </div>
      <p className="text-xs text-muted">「LINEで送る」はLINEアプリの送り先選びを開きます。送るかどうかは、そこで決められます。</p>
    </Card>
    </div>
  );
}
