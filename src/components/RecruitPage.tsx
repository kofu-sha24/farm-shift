"use client";

import Link from "next/link";
import { useState } from "react";
import { formatLong } from "@/lib/dates";
import { DEMO_TODAY, FARM_NAME } from "@/lib/demo-data";
import { joinFromRecruit, newId, newToken, shortage } from "@/lib/farm";
import { useFarm } from "@/lib/store";
import { btn, Card, Field, inputCls, Notice } from "./ui";

/** LINEで送った募集リンクの先。名前を入れて「行けます」を押すだけ */
export function RecruitPage({ dayId }: { dayId: string }) {
  const [state, update] = useFarm();
  const day = state.days.find((d) => d.id === dayId);
  const [name, setName] = useState("");
  const [joined, setJoined] = useState<{ name: string; token: string } | null>(null);

  if (!day) {
    return (
      <main className="mx-auto max-w-md p-4">
        <Card>この 募集は 見つかりません。</Card>
      </main>
    );
  }
  const short = shortage(state, day);
  const closed = day.date < DEMO_TODAY;

  return (
    <div className="mx-auto flex max-w-md flex-col">
      <header className="bg-primary px-4 pt-4 pb-3 text-on-primary">
        <div className="text-sm">{FARM_NAME}</div>
        <h1 className="text-xl font-bold">お手伝いの お願い</h1>
      </header>
      <main className="flex flex-col gap-3 px-4 py-4">
        <Card>
          <div className="text-xl font-bold">
            {formatLong(day.date)}
            <br />
            {day.task}
          </div>
          <div className="text-base">
            <b>時間</b>: {day.start}〜{day.end}
            <br />
            <b>集まる場所</b>: {day.place}
            <br />
            <b>持ってくる物</b>: {day.items}
          </div>
          {short > 0 ? (
            <div className="font-bold text-short">あと{short}人 来てほしいです</div>
          ) : (
            <div className="text-muted">人数は そろいました。ありがとうございます。</div>
          )}
        </Card>

        {joined ? (
          <>
            <Notice>
              <b>{joined.name}さん、ありがとうございます。</b>
              <br />
              「行けます」と 伝えました。当日の 場所と 時間は、あなたの ページで 見られます。
            </Notice>
            <Link href={`/w/${joined.token}`} className={`${btn.main} text-lg`}>
              わたしの ページを 開く
            </Link>
            <p className="text-xs text-muted">このページの アドレスを とっておくと、あとで また 開けます。</p>
          </>
        ) : closed ? (
          <p>この 日は もう 終わりました。</p>
        ) : short > 0 ? (
          <Card>
            <Field label="お名前" htmlFor="j-name">
              <input id="j-name" className={inputCls} value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} />
            </Field>
            <button
              type="button"
              className={`${btn.main} text-lg`}
              disabled={!name.trim()}
              onClick={() => {
                const token = newToken();
                update((s) => joinFromRecruit(s, day.id, name, { id: newId("w"), token, at: new Date().toISOString() }));
                setJoined({ name: name.trim(), token });
              }}
            >
              行けます
            </button>
            <p className="text-xs text-muted">ログインは いりません。</p>
          </Card>
        ) : null}

        <div className="rounded-lg border border-demo-line bg-demo p-3 text-sm text-demo-ink">
          デモ用: 「行けます」を押してから{" "}
          <Link href="/admin" className="font-bold underline">
            経営者の画面
          </Link>{" "}
          に戻ると、この日の 人数が 増えています。
        </div>
      </main>
    </div>
  );
}
