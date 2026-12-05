import Link from "next/link";
import { DEMO_WORKER_TOKEN, FARM_NAME } from "@/lib/demo-data";

const REPO = "https://github.com/kofu-sha24/farm-shift";
const PORTFOLIO = "https://kofu-sha24.github.io/kofusha-portfolio/";

const steps = [
  { title: "決める", body: "去年の作業日をコピーして、日付と人数を入れるだけ" },
  { title: "集める", body: "足りない日だけ、募集リンクをLINEで送る。答えはボタン1つ" },
  { title: "記録する", body: "当日の時刻を記録し、月末は給与計算用のCSVに" },
];

/** できること。分野ごとに「困りごと」を1行、そのあとに解決を並べる */
const featureGroups: { title: string; problem: string; items: string[] }[] = [
  {
    title: "作業日を決める",
    problem: "毎年同じ時期に、同じような作業日を一から書き直している",
    items: [
      "去年の作業日をコピーして、今年の同じ曜日に写す",
      "ひな形（梨の収穫、選別・箱詰めなど）を選び、日付と人数だけ入れる。人数は前回の数が最初から入る",
    ],
  },
  {
    title: "人手を集める",
    problem: "どの日に何人足りないのかが、頭の中や紙にしかない",
    items: [
      "日ごとに「必要人数 対 集まった人数」を出し、足りない日は赤でいちばん上にまとめる",
      "足りない日だけ、募集の文とリンクをLINEで送る",
      "働き手はリンクを開いて「行けます／行けません」を押すだけ。ログインはいらない",
    ],
  },
  {
    title: "働き手に伝える",
    problem: "外国人の働き手には、口頭の説明だけでは伝わりにくい",
    items: [
      "当日の場所・時間・持ち物・注意事項を、やさしい日本語でスマホに出す",
      "一人ずつの専用ページのURLを、LINEで送れる",
      "区分（技能実習・留学生など）ごとに、見落としやすい点を「確認しておくこと」として出す",
    ],
  },
  {
    title: "実績をまとめる",
    problem: "月末に手書きの出勤表から、給与を計算し直している",
    items: [
      "働き手が、はじめた時刻・おわった時刻・休けいをスマホで記録する",
      "月ごとの出勤日数と働いた時間を出し、給与計算用のCSVにする（Excelで文字化けしない）",
    ],
  },
];

const tech = [
  "Next.js 15（App Router）・React 19・TypeScript・Tailwind CSS",
  "デモはブラウザ（localStorage）に保存。本番は Supabase とログインの想定",
  "働き手はログインせず、一人ずつ違う推測しにくいURLの専用ページで使う",
  "Vitest による自動テスト（不足人数・去年のコピー・働いた時間・CSV）",
];

export default function Home() {
  const featureCount = featureGroups.reduce((n, g) => n + g.items.length, 0);
  return (
    <div>
      <div className="bg-primary text-on-primary">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-10">
          <p className="text-sm">{FARM_NAME}（架空）/ ポートフォリオ作品</p>
          <h1 className="text-2xl leading-snug font-bold sm:text-3xl">
            収穫期の人手集めを、
            <br />
            LINEで楽に
          </h1>
          <p className="text-[15px]">
            収穫期だけ働き手を入れる小規模農家のための、人手集めと実績集計のアプリです。足りない日が一目で分かり、その日だけ募集リンクをLINEで送れます。働き手はログインなしで回答できます。
          </p>
        </div>
      </div>

      <div className="mx-auto flex max-w-3xl flex-col gap-10 px-4 py-8">
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">流れは3ステップ</h2>
          <ol className="grid gap-4 sm:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-lg border border-line bg-surface p-4">
                <p className="font-bold">
                  <span className="mr-2 text-primary">{i + 1}</span>
                  {s.title}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="try-title" className="flex flex-col gap-4 rounded-2xl border-2 border-primary bg-primary/5 p-4 sm:p-6">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-bold tracking-[0.2em] text-primary">TRY IT</p>
            <h2 id="try-title" className="text-xl font-bold sm:text-2xl">
              触ってみる
              <span className="ml-2 align-middle text-sm font-bold text-primary">ログイン不要・すぐ試せます</span>
            </h2>
            <p className="text-sm text-muted">経営者と働き手、2つの立場で使えます。</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Link href="/admin" className="group rounded-xl border-t-4 border-primary bg-surface p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <p className="flex items-center gap-2 text-lg font-bold text-primary">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm text-on-primary">1</span>
                経営者として使う
              </p>
              <p className="mt-2 text-sm leading-relaxed">
                足りない日の「募集する」を押し、募集ページで「行けます」を押してから戻ると、その日の人数が増えています。
              </p>
              <span className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-bold text-on-primary group-hover:opacity-90">経営者の画面を開く →</span>
            </Link>
            <Link
              href={`/w/${DEMO_WORKER_TOKEN}`}
              className="group rounded-xl border-t-4 border-primary bg-surface p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <p className="flex items-center gap-2 text-lg font-bold text-primary">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm text-on-primary">2</span>
                働き手として答える
              </p>
              <p className="mt-2 text-sm leading-relaxed">鈴木さん（短期）のスマホに届くページです。参加の回答と、今日の仕事の確認・時刻の記録ができます。</p>
              <span className="mt-4 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-bold text-on-primary group-hover:opacity-90">働き手の画面を開く →</span>
            </Link>
          </div>
          <p className="text-xs text-muted">デモのため、入力したデータはこのブラウザの中だけに保存されます。ほかの人には見えません。</p>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">なぜ作ったか</h2>
          <p className="leading-relaxed text-muted">
            収穫期には一時的に多くの人手が要りますが、繁忙期と閑散期の差が大きく、通年で人を雇うのは難しい。多くの農家さんは、LINEや電話で1人ずつ連絡し、足りない日を頭の中で数えています。外国人の働き手は在留資格ごとに条件が違い、人を入れるほど管理も複雑になります。
            利用者には高齢の方も多いので、スマホとLINEだけで使え、働き手にはアカウント登録を求めない。それがこのアプリの考え方です。
          </p>
        </section>

        <section aria-labelledby="features-title" className="flex flex-col gap-4 rounded-2xl border-2 border-primary bg-primary/5 p-4 sm:p-6">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-bold tracking-[0.2em] text-primary">FEATURES</p>
            <h2 id="features-title" className="text-xl font-bold sm:text-2xl">
              できること
              <span className="ml-2 align-middle text-sm font-bold text-primary">
                {featureGroups.length}つの分野・{featureCount}の機能
              </span>
            </h2>
            <p className="text-sm text-muted">収穫期の人手を「決める・集める・記録する」まで。</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {featureGroups.map((g, i) => (
              <div key={g.title} className="rounded-xl border-t-4 border-primary bg-surface p-4 shadow-sm">
                <p className="flex items-center gap-2 text-lg font-bold text-primary">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm text-on-primary">{i + 1}</span>
                  {g.title}
                </p>
                <p className="mt-2 text-sm text-muted">困りごと: {g.problem}</p>
                <ul className="mt-3 flex flex-col gap-2 text-sm leading-relaxed">
                  {g.items.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span aria-hidden className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                        ✓
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-5">
            <h2 className="font-bold">使った技術</h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
              {tech.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-5">
            <h2 className="font-bold">なぜこう作ったか</h2>
            <p className="text-sm text-muted">働き手をログインさせない理由、確定人数の数え方、法令の判断をアプリでしない理由など、設計の方針をまとめています。</p>
            <div className="flex flex-wrap gap-3 text-sm">
              <a href={`${REPO}#方針`} className="font-bold text-primary underline" target="_blank" rel="noreferrer">
                設計の方針
              </a>
              <a href={REPO} className="font-bold text-primary underline" target="_blank" rel="noreferrer">
                ソースコード（GitHub）
              </a>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-5">
          <h2 className="font-bold">ご相談について</h2>
          <p className="text-sm leading-relaxed text-muted">
            作業の種類や働き手の区分、給与計算の形式は農家さんごとに異なるため、実際の導入では運用に合わせて作り込みます。在留資格の確認など、法令の判断はアプリでは行いません。人手の集め方に限らず、小さな現場の業務効率化（自動化・ツール開発）のご相談を承っています。
            同じ農園の
            <a href="https://farm-orders-pi.vercel.app" className="underline">
              直販受注
            </a>
            のデモもあります。
          </p>
          <p className="border-t border-line pt-3 text-[15px]">
            つくった人: 光風舎 小原由加 —{" "}
            <a href={PORTFOLIO} className="font-bold text-primary underline">
              ほかの作品とご相談はポートフォリオサイトへ
            </a>
          </p>
        </section>

        <p className="text-xs text-muted">農園・働き手・数字・人数・時間はすべて架空の想定です。</p>
      </div>
    </div>
  );
}
