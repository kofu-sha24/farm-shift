"use client";

import Link from "next/link";
import { useState } from "react";
import { KindChecklist, KindChecklistToggle } from "@/components/KindChecklist";
import { btn, Card, CopyButton, Field, inputCls, Notice } from "@/components/ui";
import { DEMO_TODAY } from "@/lib/demo-data";
import { addWorker, newId, newToken, upcomingDays } from "@/lib/farm";
import { useFarm } from "@/lib/store";
import { WORKER_KINDS, type WorkerKind } from "@/lib/types";

export default function WorkersPage() {
  const [state, update] = useFarm();
  const [name, setName] = useState("");
  const [kind, setKind] = useState<WorkerKind>("短期");
  const [contact, setContact] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const upcoming = upcomingDays(state, DEMO_TODAY, 60);

  const origin = typeof window === "undefined" ? "" : window.location.origin;

  return (
    <>
      <h1 className="text-xl font-bold">働き手（{state.workers.length}人）</h1>
      <Card className="border-2 border-primary">
        <b>働き手を追加</b>
        {msg && <Notice>{msg}</Notice>}
        <Field label="名前" htmlFor="w-name">
          <input id="w-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="区分" htmlFor="w-kind">
          <select id="w-kind" className={inputCls} value={kind} onChange={(e) => setKind(e.target.value as WorkerKind)}>
            {WORKER_KINDS.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </Field>
        <KindChecklist kind={kind} />
        <Field label="連絡先（LINEの名前や電話番号。なくてもよい）" htmlFor="w-contact">
          <input id="w-contact" className={inputCls} value={contact} onChange={(e) => setContact(e.target.value)} />
        </Field>
        <button
          type="button"
          className={btn.main}
          disabled={!name.trim()}
          onClick={() => {
            update((s) => addWorker(s, { name, kind, contact }, newId("w"), newToken()));
            setMsg(`${name.trim()}さんを追加しました。下の一覧のいちばん上に出ています。`);
            setName("");
            setContact("");
          }}
        >
          追加する
        </button>
      </Card>
      <p className="text-sm text-muted">
        一覧は、新しく追加した人が上です。一人ずつ、専用のページのURLがあります。LINEで送ると、ログインなしで予定の確認と回答ができます。
      </p>

      <div className="flex flex-col gap-3">
        {[...state.workers].reverse().map((w) => {
          const unanswered = upcoming.filter(
            (d) => !state.answers.some((a) => a.dayId === d.id && a.workerId === w.id),
          ).length;
          const url = `${origin}/w/${w.token}`;
          return (
            <Card key={w.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <b>{w.name}</b>
                <span className="text-sm text-muted">{w.kind}</span>
              </div>
              <KindChecklistToggle kind={w.kind} />
              <div className="text-sm text-muted">
                {unanswered > 0 ? `まだ答えていない作業日: ${unanswered}日` : "これからの作業日に、すべて答えています"}
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <CopyButton text={url} label="専用ページのURLをコピー" />
                <Link href={`/w/${w.token}`} className={btn.sub}>
                  この人のページを見る
                </Link>
              </div>
            </Card>
          );
        })}
      </div>

    </>
  );
}
