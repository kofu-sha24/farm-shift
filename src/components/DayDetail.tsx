"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatLong, formatDuration } from "@/lib/dates";
import { DEMO_TODAY } from "@/lib/demo-data";
import { answerOf, confirmedCount, recordOf, removeDay, shortage, updateDay, workedMinutes } from "@/lib/farm";
import { useFarm } from "@/lib/store";
import type { WorkDay } from "@/lib/types";
import { RecruitPanel } from "./DayCard";
import { btn, Card, Field, FillBar, inputCls, Notice, ShortChip } from "./ui";

export function DayDetail({ id }: { id: string }) {
  const [state, update] = useFarm();
  const router = useRouter();
  const day = state.days.find((d) => d.id === id);
  const [edit, setEdit] = useState<WorkDay | null>(null);
  const [recruit, setRecruit] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!day) {
    return (
      <Card>
        <p>この作業日は見つかりません。消されたか、デモを最初に戻した可能性があります。</p>
        <Link href="/admin/days" className="underline">
          作業日の一覧へ
        </Link>
      </Card>
    );
  }

  const short = shortage(state, day);
  const isPast = day.date < DEMO_TODAY;
  const groups = {
    yes: state.workers.filter((w) => answerOf(state, day.id, w.id)?.status === "yes"),
    no: state.workers.filter((w) => answerOf(state, day.id, w.id)?.status === "no"),
    none: state.workers.filter((w) => !answerOf(state, day.id, w.id)),
  };
  const form = edit ?? day;
  const setForm = (patch: Partial<WorkDay>) => setEdit({ ...form, ...patch });

  return (
    <>
      <Link href="/admin/days" className="text-sm underline">
        ← 作業日の一覧
      </Link>
      <div className="flex items-start justify-between gap-2">
        <h1 className="text-xl font-bold">
          {formatLong(day.date)} {day.task}
        </h1>
        <ShortChip short={short} />
      </div>
      <FillBar confirmed={confirmedCount(state, day.id)} need={day.need} />
      {!isPast && short > 0 && !recruit && (
        <button type="button" className={btn.line} onClick={() => setRecruit(true)}>
          募集する（LINEで送る）
        </button>
      )}
      {recruit && <RecruitPanel state={state} day={day} onClose={() => setRecruit(false)} />}

      <Card>
        <b>回答（{state.workers.length}人中）</b>
        <AnswerGroup title="行けます" names={groups.yes.map((w) => {
          const rec = recordOf(state, day.id, w.id);
          const m = rec ? workedMinutes(rec) : null;
          return `${w.name}${isPast && m ? `（${formatDuration(m)}）` : ""}`;
        })} />
        <AnswerGroup title="行けません" names={groups.no.map((w) => w.name)} />
        <AnswerGroup title="まだ答えていない" names={groups.none.map((w) => w.name)} />
      </Card>

      <Card>
        <b>作業の内容（働き手のスマホに出ます）</b>
        {saved && <Notice>保存しました。</Notice>}
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="必要な人数" htmlFor="e-need">
            <input id="e-need" type="number" min={1} className={inputCls} value={form.need}
              onChange={(e) => setForm({ need: Math.max(1, parseInt(e.target.value, 10) || 1) })} />
          </Field>
          <Field label="はじまり" htmlFor="e-start">
            <input id="e-start" type="time" className={inputCls} value={form.start} onChange={(e) => setForm({ start: e.target.value })} />
          </Field>
          <Field label="おわり" htmlFor="e-end">
            <input id="e-end" type="time" className={inputCls} value={form.end} onChange={(e) => setForm({ end: e.target.value })} />
          </Field>
        </div>
        <Field label="集まる場所" htmlFor="e-place">
          <input id="e-place" className={inputCls} value={form.place} onChange={(e) => setForm({ place: e.target.value })} />
        </Field>
        <Field label="持ってくる物" htmlFor="e-items">
          <input id="e-items" className={inputCls} value={form.items} onChange={(e) => setForm({ items: e.target.value })} />
        </Field>
        <Field label="気をつけること（1行に1つ。やさしい日本語で）" htmlFor="e-notes">
          <textarea id="e-notes" rows={4} className={inputCls} value={form.notes.join("\n")}
            onChange={(e) => setForm({ notes: e.target.value.split("\n") })} />
        </Field>
        <button
          type="button"
          className={btn.main}
          disabled={!edit}
          onClick={() => {
            if (!edit) return;
            update((s) => updateDay(s, { ...edit, notes: edit.notes.map((n) => n.trim()).filter(Boolean) }));
            setEdit(null);
            setSaved(true);
            setTimeout(() => setSaved(false), 2500);
          }}
        >
          変更を保存する
        </button>
      </Card>

      <button
        type="button"
        className={btn.danger}
        onClick={() => {
          if (!window.confirm(`${formatLong(day.date)} ${day.task}を消します。回答と実績も消えます。よろしいですか？`)) return;
          update((s) => removeDay(s, day.id));
          router.push("/admin/days");
        }}
      >
        この作業日を消す
      </button>
    </>
  );
}

function AnswerGroup({ title, names }: { title: string; names: string[] }) {
  return (
    <div>
      <div className="text-sm text-muted">
        {title}（{names.length}人）
      </div>
      <div>{names.length ? names.join("、") : "なし"}</div>
    </div>
  );
}
