import Link from "next/link";
import { DEMO_WORKER_TOKEN, FARM_NAME } from "@/lib/demo-data";

const FEATURES: [string, string][] = [
  ["作業日の登録", "去年の作業日をコピーするか、ひな形を選んで日付と人数を入れるだけ。"],
  ["人手の充足状況", "日ごとに「必要人数 対 集まった人数」を表示し、足りない日を目立たせる。"],
  ["募集リンク", "足りない日だけ、募集の文とリンクをLINEで送る。"],
  ["参加回答", "働き手はリンクを開いて「行けます／行けません」を押すだけ。ログインはいらない。"],
  ["当日の作業指示", "場所・時間・持ち物・注意事項を、やさしい日本語でスマホに出す。"],
  ["実績と月の集計", "はじめた時刻・おわった時刻・休けいを記録し、給与計算用のCSVにする。"],
];

export default function Home() {
  return (
    <div>
      <div className="bg-primary text-on-primary">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-10">
          <p className="text-sm">{FARM_NAME}（架空）/ ポートフォリオ作品</p>
          <h1 className="text-2xl leading-snug font-bold sm:text-3xl">
            繁忙期の人手集めを、
            <br />
            LINEとスマホで楽にする
          </h1>
          <p className="text-[15px]">
            収穫期だけ、短期・パート・技能実習生などの働き手を入れる農家のための、シフト・人手管理アプリです。
          </p>
        </div>
      </div>

      <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-8">
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">触ってみる</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              href="/admin"
              className="flex flex-col gap-1 rounded-xl border-2 border-primary bg-surface p-4 hover:bg-ok-bg"
            >
              <b className="text-lg text-primary">経営者の画面 →</b>
              <span className="text-sm text-muted">今週の作業と人手、作業日の登録、実績の集計</span>
            </Link>
            <Link
              href={`/w/${DEMO_WORKER_TOKEN}`}
              className="flex flex-col gap-1 rounded-xl border-2 border-primary bg-surface p-4 hover:bg-ok-bg"
            >
              <b className="text-lg text-primary">働き手の画面 →</b>
              <span className="text-sm text-muted">鈴木さん（短期）のスマホに届くページ。参加回答と今日の仕事</span>
            </Link>
          </div>
          <p className="text-sm text-muted">
            おすすめの順番: 経営者の画面で、足りない日の「募集する」を押す → 募集ページで「行けます」を押す →
            経営者の画面に戻ると、人数が増えています。
          </p>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">できること</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {FEATURES.map(([title, text]) => (
              <li key={title} className="rounded-xl border border-line bg-surface p-4">
                <b>{title}</b>
                <p className="text-[15px] text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <p className="text-sm text-muted">
          在留資格の確認など、法令の判断はアプリでは行いません。数字・人数・時間はすべて想定です。
        </p>
      </div>
    </div>
  );
}
