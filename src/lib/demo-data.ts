import { addDays } from "./dates";
import type { Answer, FarmState, Template, WorkDay, Worker, WorkRecord } from "./types";

/**
 * デモ用の架空データ。農園・人・日付・人数はすべて架空です。
 * 画面の「今日」は DEMO_TODAY に固定する（いつ開いても、繁忙期のまん中を見せるため）。
 */

export const FARM_NAME = "やまなみ果樹園";
export const SITE_TITLE = "やまなみ果樹園 繁忙期シフト（デモ）";
export const DEMO_TODAY = "2026-10-11";

export const TEMPLATES: Template[] = [
  {
    task: "梨の収穫",
    start: "08:00",
    end: "12:00",
    need: 8,
    place: "第2圃場の入口",
    items: "長ぐつ・軍手・ぼうし・水",
    notes: ["きずが ある 梨は、赤い かごに 入れます。", "はしごは 2人で つかいます。", "水を こまめに のみます。"],
  },
  {
    task: "りんごの収穫",
    start: "08:00",
    end: "15:00",
    need: 10,
    place: "第1圃場",
    items: "長ぐつ・軍手・ぼうし・水・おべんとう",
    notes: [
      "りんごは 下から 上へ まわして とります。",
      "きずが ある りんごは、赤い かごに 入れます。",
      "12時から 1時間 休けいです。",
    ],
  },
  {
    task: "選別・箱詰め",
    start: "09:00",
    end: "16:00",
    need: 6,
    place: "作業場",
    items: "エプロン・軍手・おべんとう",
    notes: [
      "見本の 大きさを 見て、分けます。",
      "のしが ある 箱には、黄色い 紙を はります。",
      "12時から 1時間 休けいです。",
    ],
  },
  {
    task: "発送準備",
    start: "09:00",
    end: "12:00",
    need: 4,
    place: "作業場",
    items: "エプロン",
    notes: ["送り先の 紙を、箱の 上に はります。", "重い 箱は 2人で 運びます。"],
  },
];

const W: [string, string, Worker["kind"], string][] = [
  ["w1", "鈴木 一郎", "短期", "suzuki-k7m2p9xq"],
  ["w2", "田村 花", "週末", "tamura-r4v8n2wd"],
  ["w3", "グエン・ティ・ラン", "技能実習", "nguyen-h3t9c6ub"],
  ["w4", "森 和子", "近所の手伝い", "mori-z8q2k5ye"],
  ["w5", "佐々木 健", "パート", "sasaki-m6w3j7pa"],
  ["w6", "小川 美穂", "パート", "ogawa-b9e4s2rn"],
  ["w7", "中島 翔", "短期", "nakajima-x5c8f3tg"],
  ["w8", "チャン・ヴァン・ミン", "技能実習", "tran-p2n7d4kv"],
  ["w9", "石井 さとみ", "週末", "ishii-u7y3a9hm"],
  ["w10", "山本 進", "近所の手伝い", "yamamoto-g4k6q8zc"],
  ["w11", "山並 優子", "家族", "yamanami-c3f5w9es"],
  ["w12", "マリア・サントス", "特定技能", "santos-v6r2m8kd"],
  ["w13", "リー・ジュン", "留学生", "li-t9w4b3np"],
];

/** デモで最初に開く働き手（鈴木さん） */
export const DEMO_WORKER_TOKEN = "suzuki-k7m2p9xq";

const tpl = (task: string) => TEMPLATES.find((t) => t.task === task)!;

type DaySeed = { id: string; date: string; task: string; need: number; yes: string[]; no?: string[] };

const DAYS: DaySeed[] = [
  // 先週〜昨日（実績あり）
  { id: "d1", date: "2026-10-02", task: "りんごの収穫", need: 8, yes: ["w1", "w3", "w4", "w5", "w6", "w7", "w8", "w11"] },
  { id: "d2", date: "2026-10-06", task: "梨の収穫", need: 8, yes: ["w1", "w3", "w4", "w5", "w8", "w10", "w11"] },
  { id: "d3", date: "2026-10-08", task: "選別・箱詰め", need: 6, yes: ["w1", "w3", "w4", "w5", "w6", "w11"] },
  { id: "d4", date: "2026-10-10", task: "りんごの収穫", need: 10, yes: ["w1", "w2", "w3", "w5", "w6", "w7", "w8", "w9", "w10", "w11"] },
  // 今日
  { id: "d5", date: "2026-10-11", task: "りんごの収穫", need: 6, yes: ["w1", "w2", "w3", "w8", "w9", "w11"] },
  // これから
  { id: "d6", date: "2026-10-12", task: "選別・箱詰め", need: 5, yes: ["w1", "w4", "w5", "w6", "w11"] },
  { id: "d7", date: "2026-10-14", task: "梨の収穫", need: 8, yes: ["w1", "w3", "w5", "w8", "w11"], no: ["w6", "w10"] },
  { id: "d8", date: "2026-10-15", task: "りんごの収穫", need: 10, yes: ["w1", "w3", "w4", "w5", "w6", "w7", "w8", "w9", "w10", "w11"] },
  { id: "d9", date: "2026-10-16", task: "選別・箱詰め", need: 6, yes: ["w4", "w5", "w6", "w11"], no: ["w7"] },
  { id: "d10", date: "2026-10-17", task: "発送準備", need: 4, yes: ["w2", "w6", "w9", "w11"] },
  { id: "d11", date: "2026-10-21", task: "りんごの収穫", need: 10, yes: ["w1", "w3", "w8"] },
];

/** 去年の10月後半の作業日（「去年の作業日をコピー」で今年に写す） */
const LAST_YEAR: [string, string, number][] = [
  ["2025-10-22", "りんごの収穫", 10],
  ["2025-10-23", "選別・箱詰め", 6],
  ["2025-10-24", "発送準備", 4],
  ["2025-10-28", "りんごの収穫", 10],
  ["2025-10-30", "選別・箱詰め", 6],
];

const BREAK: Record<string, number> = { "梨の収穫": 15, "りんごの収穫": 60, "選別・箱詰め": 60, "発送準備": 0 };

/** 実績の小さなゆらぎ（早く帰った・遅れて来た） */
const ADJUST: Record<string, Partial<Pick<WorkRecord, "start" | "end">>> = {
  "d2:w10": { end: "11:30" },
  "d4:w9": { start: "09:00" },
  "d1:w7": { end: "14:00" },
};

export function createDemoState(): FarmState {
  const workers: Worker[] = W.map(([id, name, kind, token]) => ({ id, name, kind, token, contact: "" }));
  const days: WorkDay[] = DAYS.map((s) => {
    const t = tpl(s.task);
    return { ...t, notes: [...t.notes], id: s.id, date: s.date, need: s.need };
  });
  const answers: Answer[] = DAYS.flatMap((s) => {
    const at = `${addDays(s.date, -4)}T20:00:00+09:00`;
    return [
      ...s.yes.map((workerId) => ({ dayId: s.id, workerId, status: "yes" as const, at })),
      ...(s.no ?? []).map((workerId) => ({ dayId: s.id, workerId, status: "no" as const, at })),
    ];
  });
  const records: WorkRecord[] = DAYS.filter((s) => s.date < DEMO_TODAY).flatMap((s) => {
    const t = tpl(s.task);
    return s.yes.map((workerId) => ({
      dayId: s.id,
      workerId,
      start: t.start,
      end: t.end,
      breakMin: BREAK[s.task] ?? 0,
      ...ADJUST[`${s.id}:${workerId}`],
    }));
  });
  const lastYear: WorkDay[] = LAST_YEAR.map(([date, task, need], i) => {
    const t = tpl(task);
    return { ...t, notes: [...t.notes], id: `ly${i + 1}`, date, need };
  });
  return {
    version: 1,
    workers,
    days,
    answers,
    records,
    templates: TEMPLATES.map((t) => ({ ...t, notes: [...t.notes] })),
    lastYear,
  };
}
