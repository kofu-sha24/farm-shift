"use client";

import { useState } from "react";
import { DayCard } from "@/components/DayCard";
import { btn, Card, Field, inputCls, Notice } from "@/components/ui";
import { addDays, formatShort } from "@/lib/dates";
import { DEMO_TODAY } from "@/lib/demo-data";
import { addDay, copyLastYear, lastNeedFor, newId, sortDays } from "@/lib/farm";
import { useFarm } from "@/lib/store";

export default function DaysPage() {
  const [state, update] = useFarm();
  const today = DEMO_TODAY;
  const [pick, setPick] = useState(state.templates[0]?.task ?? "");
  const [date, setDate] = useState(addDays(today, 10));
  const [needInput, setNeedInput] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ text: string; tone: "ok" | "short" } | null>(null);
  const [showPast, setShowPast] = useState(false);

  const template = state.templates.find((t) => t.task === pick);
  const prevNeed = lastNeedFor(state, pick);
  const defaultNeed = prevNeed ?? template?.need ?? 1;
  const need = needInput ?? String(defaultNeed);

  const upcoming = sortDays(state.days.filter((d) => d.date >= today));
  const past = sortDays(state.days.filter((d) => d.date < today)).reverse();

  function register() {
    if (!template) return;
    const n = parseInt(need, 10);
    if (!date || !(n >= 1)) {
      setMsg({ text: "日付と、1人以上の人数を入れてください。", tone: "short" });
      return;
    }
    if (state.days.some((d) => d.date === date && d.task === pick)) {
      setMsg({ text: `${formatShort(date)}の${pick}は、もう登録されています。`, tone: "short" });
      return;
    }
    update((s) => addDay(s, template, date, n, newId("d")));
    setMsg({ text: `${formatShort(date)} ${pick}（${n}人）を登録しました。`, tone: "ok" });
    setNeedInput(null);
  }

  function copy() {
    let added = 0;
    update((s) => {
      const r = copyLastYear(s, today, () => newId("d"));
      added = r.added.length;
      return r.state;
    });
    setMsg(
      added > 0
        ? { text: `去年の作業日を${added}日分、今年の同じ曜日にコピーしました。下の一覧で人数を確かめてください。`, tone: "ok" }
        : { text: "コピーできる去年の作業日はありません（もう全部あります）。", tone: "short" },
    );
  }

  return (
    <>
      <h1 className="text-xl font-bold">作業日を登録</h1>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}

      <Card className="border-2 border-primary">
        <b>去年の作業日をコピー</b>
        <p className="text-sm text-muted">
          去年の10月後半の作業日（{state.lastYear.length}日分）を、今年の同じ曜日にずらして入れます。人数・場所・持ち物はそのまま引き継ぎます。
        </p>
        <button type="button" className={btn.main} onClick={copy}>
          コピーして追加する
        </button>
      </Card>

      <Card>
        <b>ひな形から作る</b>
        <div className="flex flex-wrap gap-2" role="group" aria-label="作業のひな形">
          {state.templates.map((t) => (
            <button
              key={t.task}
              type="button"
              aria-pressed={t.task === pick}
              onClick={() => {
                setPick(t.task);
                setNeedInput(null);
              }}
              className={`min-h-11 rounded-full border px-4 text-sm ${
                t.task === pick ? "border-primary bg-primary font-bold text-on-primary" : "border-muted bg-surface"
              }`}
            >
              {t.task}
            </button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="日付" htmlFor="f-date">
            <input id="f-date" type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label={prevNeed ? `必要な人数（前回は${prevNeed}人）` : "必要な人数"} htmlFor="f-need">
            <input
              id="f-need"
              type="number"
              inputMode="numeric"
              min={1}
              className={inputCls}
              value={need}
              onChange={(e) => setNeedInput(e.target.value)}
            />
          </Field>
        </div>
        {template && (
          <p className="text-sm text-muted">
            {template.start}〜{template.end} / {template.place} / 持ち物: {template.items}
          </p>
        )}
        <button type="button" className={`${btn.main} text-lg`} onClick={register}>
          この日を登録する
        </button>
      </Card>

      <h2 className="mt-2 font-bold">これからの作業日（{upcoming.length}日）</h2>
      <div className="flex flex-col gap-3">
        {upcoming.map((d) => (
          <DayCard key={d.id} state={state} day={d} today={today} />
        ))}
      </div>

      <button type="button" className={btn.sub} onClick={() => setShowPast((v) => !v)} aria-expanded={showPast}>
        {showPast ? "終わった作業日をかくす" : `終わった作業日を見る（${past.length}日）`}
      </button>
      {showPast && (
        <div className="flex flex-col gap-3">
          {past.map((d) => (
            <DayCard key={d.id} state={state} day={d} today={today} />
          ))}
        </div>
      )}
    </>
  );
}
