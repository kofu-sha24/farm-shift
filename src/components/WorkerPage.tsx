"use client";

import Link from "next/link";
import { useState } from "react";
import { formatDuration, formatLong, monthOf, toMinutes } from "@/lib/dates";
import { DEMO_TODAY, FARM_NAME } from "@/lib/demo-data";
import {
  answerOf,
  recordOf,
  relativeLabel,
  saveRecord,
  setAnswer,
  shortage,
  sortDays,
  upcomingDays,
  workedMinutes,
} from "@/lib/farm";
import { useFarm } from "@/lib/store";
import type { AnswerStatus, WorkDay, Worker } from "@/lib/types";
import { btn, Card, Field, inputCls, Notice } from "./ui";

type Tab = "plan" | "today" | "records";

export function WorkerPage({ token }: { token: string }) {
  const [state] = useFarm();
  const worker = state.workers.find((w) => w.token === token);
  const [tab, setTab] = useState<Tab>("plan");

  if (!worker) {
    return (
      <main className="mx-auto max-w-md p-4">
        <Card>
          <p>このページは 見つかりません。農園の人に 聞いてください。</p>
          <Link href="/" className="underline">
            はじめに もどる
          </Link>
        </Card>
      </main>
    );
  }

  const tabs: [Tab, string][] = [
    ["plan", "予定と回答"],
    ["today", "今日の仕事"],
    ["records", "わたしの記録"],
  ];

  return (
    <div className="mx-auto flex min-h-[calc(100vh-60px)] max-w-md flex-col">
      <header className="bg-primary px-4 pt-4 pb-3 text-on-primary">
        <div className="text-sm">{FARM_NAME}</div>
        <h1 className="text-xl font-bold">{worker.name}さんの ページ</h1>
      </header>
      <nav className="flex border-b border-line bg-surface" aria-label="メニュー">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-current={tab === key ? "page" : undefined}
            onClick={() => setTab(key)}
            className={`min-h-12 flex-1 border-b-4 text-[15px] ${
              tab === key ? "border-primary font-bold text-primary" : "border-transparent text-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>
      <main className="flex flex-1 flex-col gap-3 px-4 py-4">
        {tab === "plan" && <PlanTab worker={worker} />}
        {tab === "today" && <TodayTab worker={worker} />}
        {tab === "records" && <RecordsTab worker={worker} />}
        <p className="mt-auto pt-4 text-sm text-muted">
          ログインは いりません。このページは {worker.name}さん だけの ページです。
        </p>
        <DemoSwitcher current={worker} />
      </main>
    </div>
  );
}

function PlanTab({ worker }: { worker: Worker }) {
  const [state, update] = useFarm();
  const days = upcomingDays(state, DEMO_TODAY, 14).filter((d) => d.date > DEMO_TODAY);
  const open = days.filter((d) => !answerOf(state, d.id, worker.id)).length;

  function answer(day: WorkDay, status: AnswerStatus) {
    update((s) => setAnswer(s, day.id, worker.id, status, new Date().toISOString()));
  }

  return (
    <>
      <p className="text-[17px]">
        {worker.name}さん、こんにちは。
        <br />
        {open > 0 ? (
          <>
            <b>{open}日</b> の 返事を まっています。来られる日を 教えてください。
          </>
        ) : (
          "すべての日に 返事を もらいました。ありがとうございます。"
        )}
      </p>
      {days.map((d) => {
        const a = answerOf(state, d.id, worker.id)?.status;
        const short = shortage(state, d);
        return (
          <Card key={d.id} className={a ? "" : "border-2 border-primary"}>
            <div className="text-sm text-muted">{relativeLabel(DEMO_TODAY, d.date)}</div>
            <div className="text-lg font-bold">
              {formatLong(d.date)}
              <br />
              {d.task}
            </div>
            <div className="text-base">
              <b>時間</b>: {d.start}〜{d.end}
              <br />
              <b>集まる場所</b>: {d.place}
              <br />
              <b>持ってくる物</b>: {d.items}
            </div>
            {short > 0 && a !== "yes" && <div className="font-bold text-short">あと{short}人 来てほしいです</div>}
            {a === "yes" && <Notice>「行けます」と 答えました。ありがとうございます。</Notice>}
            {a === "no" && <div className="rounded-lg bg-track px-3 py-2">「行けません」と 答えました。</div>}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={a === "yes"}
                onClick={() => answer(d, "yes")}
                className={`${a === "yes" ? btn.main : btn.sub} text-lg`}
              >
                行けます
              </button>
              <button
                type="button"
                aria-pressed={a === "no"}
                onClick={() => answer(d, "no")}
                className={`${a === "no" ? `${btn.sub} bg-track` : btn.sub} text-lg`}
              >
                行けません
              </button>
            </div>
            {a && <p className="text-xs text-muted">答えは あとから 変えられます。</p>}
          </Card>
        );
      })}
      {days.length === 0 && <p>これからの 予定は まだ ありません。</p>}
    </>
  );
}

function TodayTab({ worker }: { worker: Worker }) {
  const [state] = useFarm();
  const day = state.days.find((d) => d.date === DEMO_TODAY && answerOf(state, d.id, worker.id)?.status === "yes");
  if (!day) {
    return <p className="text-[17px]">今日は {worker.name}さんの 仕事は ありません。</p>;
  }
  return (
    <>
      <Card>
        <div className="text-sm text-muted">{formatLong(day.date)}</div>
        <div className="text-xl font-bold">今日の仕事: {day.task}</div>
        <div className="text-base">
          <b>場所</b>: {day.place}
          <br />
          <b>時間</b>: {day.start}〜{day.end}
          <br />
          <b>持ってくる物</b>: {day.items}
        </div>
      </Card>
      {day.notes.length > 0 && (
        <Card>
          <b>気をつけること</b>
          <ol className="list-decimal pl-6 text-base">
            {day.notes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ol>
        </Card>
      )}
      <RecordForm key={day.id} worker={worker} day={day} />
    </>
  );
}

function RecordForm({ worker, day }: { worker: Worker; day: WorkDay }) {
  const [state, update] = useFarm();
  const existing = recordOf(state, day.id, worker.id);
  const [start, setStart] = useState(existing?.start ?? day.start);
  const [end, setEnd] = useState(existing?.end ?? day.end);
  const [breakMin, setBreakMin] = useState(String(existing?.breakMin ?? defaultBreak(day)));
  const [msg, setMsg] = useState<{ text: string; tone: "ok" | "short" } | null>(null);

  function save() {
    const rec = { dayId: day.id, workerId: worker.id, start, end, breakMin: parseInt(breakMin, 10) || 0 };
    const m = workedMinutes(rec);
    if (m === null) {
      setMsg({ text: "時刻が 合いません。もう一度 見てください。", tone: "short" });
      return;
    }
    update((s) => saveRecord(s, rec));
    setMsg({ text: `記録しました: ${formatDuration(m)}。経営者の画面の「実績・集計」に 入ります。`, tone: "ok" });
  }

  return (
    <Card>
      <b>仕事の 記録</b>
      <div className="grid grid-cols-2 gap-3">
        <Field label="はじめた 時刻" htmlFor="r-s">
          <input id="r-s" type="time" className={inputCls} value={start} onChange={(e) => setStart(e.target.value)} />
        </Field>
        <Field label="おわった 時刻" htmlFor="r-e">
          <input id="r-e" type="time" className={inputCls} value={end} onChange={(e) => setEnd(e.target.value)} />
        </Field>
      </div>
      <Field label="休けい（分）" htmlFor="r-b">
        <input id="r-b" type="number" inputMode="numeric" min={0} step={5} className={inputCls} value={breakMin}
          onChange={(e) => setBreakMin(e.target.value)} />
      </Field>
      <button type="button" className={`${btn.main} text-lg`} onClick={save}>
        {existing ? "記録を なおす" : "記録する"}
      </button>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
    </Card>
  );
}

function RecordsTab({ worker }: { worker: Worker }) {
  const [state] = useFarm();
  const month = monthOf(DEMO_TODAY);
  const dayById = new Map(state.days.map((d) => [d.id, d]));
  const recs = state.records
    .filter((r) => r.workerId === worker.id && monthOf(dayById.get(r.dayId)?.date ?? "") === month)
    .map((r) => ({ r, d: dayById.get(r.dayId)! }));
  const ordered = sortDays(recs.map((x) => x.d)).map((d) => recs.find((x) => x.d.id === d.id)!);
  const total = recs.reduce((s, x) => s + (workedMinutes(x.r) ?? 0), 0);
  return (
    <>
      <p className="text-[17px]">
        {Number(month.slice(5))}月に 働いた 時間: <b>{formatDuration(total)}</b>（{recs.length}日）
      </p>
      {ordered.map(({ r, d }) => (
        <div key={d.id} className="flex justify-between rounded-lg border border-line bg-surface px-3 py-2">
          <span>
            {formatLong(d.date)} {d.task}
          </span>
          <span className="tabular-nums">{formatDuration(workedMinutes(r) ?? 0)}</span>
        </div>
      ))}
      {recs.length === 0 && <p>まだ 記録は ありません。</p>}
    </>
  );
}

/** 休けいの初期値: 6時間以上の作業は60分、それより短い作業は15分 */
function defaultBreak(day: WorkDay): number {
  return toMinutes(day.end) - toMinutes(day.start) >= 360 ? 60 : 15;
}

/** デモ用: ほかの働き手のページに切り替える */
function DemoSwitcher({ current }: { current: Worker }) {
  const [state] = useFarm();
  return (
    <div className="rounded-lg border border-demo-line bg-demo p-3 text-sm text-demo-ink">
      <label htmlFor="demo-switch" className="block font-bold">
        デモ用: ほかの働き手の ページを見る
      </label>
      <select
        id="demo-switch"
        className={`${inputCls} mt-1`}
        value={current.token}
        onChange={(e) => {
          window.location.href = `/w/${e.target.value}`;
        }}
      >
        {state.workers.map((w) => (
          <option key={w.id} value={w.token}>
            {w.name}（{w.kind}）
          </option>
        ))}
      </select>
      <Link href="/admin" className="mt-2 inline-block underline">
        経営者の画面へ
      </Link>
    </div>
  );
}
