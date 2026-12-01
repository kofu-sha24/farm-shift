import { describe, expect, it } from "vitest";
import { addDays, daysBetween, formatShort } from "./dates";
import { CHECKLIST } from "./checklist";
import { WORKER_KINDS } from "./types";
import { createDemoState, DEMO_TODAY, TEMPLATES } from "./demo-data";
import {
  addDay,
  confirmedCount,
  copyLastYear,
  joinFromRecruit,
  lastNeedFor,
  monthlySummary,
  recruitMessage,
  removeDay,
  setAnswer,
  shortage,
  shortDays,
  summaryCsv,
  workedMinutes,
} from "./farm";

const day = (s: ReturnType<typeof createDemoState>, id: string) => s.days.find((d) => d.id === id)!;

describe("日付", () => {
  it("曜日つきで表示し、日数を数える", () => {
    expect(formatShort("2026-10-14")).toBe("10/14(水)");
    expect(daysBetween("2026-10-11", "2026-10-14")).toBe(3);
    expect(addDays("2026-10-31", 1)).toBe("2026-11-01");
  });
});

describe("人数の集計", () => {
  it("デモでは 3日後の 10/14 が あと3人、10/16 が あと2人 足りない", () => {
    const s = createDemoState();
    expect(shortage(s, day(s, "d7"))).toBe(3);
    expect(shortDays(s, DEMO_TODAY, 7).map((d) => [d.date, shortage(s, d)])).toEqual([
      ["2026-10-14", 3],
      ["2026-10-16", 2],
    ]);
  });

  it("「行けません」は人数に数えない。答えを変えると数が変わる", () => {
    let s = createDemoState();
    expect(confirmedCount(s, "d7")).toBe(5);
    s = setAnswer(s, "d7", "w6", "yes", "t");
    expect(confirmedCount(s, "d7")).toBe(6);
    s = setAnswer(s, "d7", "w6", "no", "t");
    expect(confirmedCount(s, "d7")).toBe(5);
    expect(s.answers.filter((a) => a.dayId === "d7" && a.workerId === "w6")).toHaveLength(1);
  });

  it("多く集まっても、不足はマイナスにならない", () => {
    let s = createDemoState();
    s = setAnswer(s, "d10", "w1", "yes", "t");
    expect(shortage(s, day(s, "d10"))).toBe(0);
  });
});

describe("作業日の登録", () => {
  it("ひな形から作ると、前回の人数を初期値に使える", () => {
    const s = createDemoState();
    expect(lastNeedFor(s, "梨の収穫")).toBe(8);
    const next = addDay(s, TEMPLATES[0], "2026-10-20", 7, "new1");
    expect(day(next, "new1")).toMatchObject({ task: "梨の収穫", date: "2026-10-20", need: 7, place: "第2圃場の入口" });
    // ひな形の注意事項は、作業日ごとに別のものとして持つ
    expect(day(next, "new1").notes).not.toBe(TEMPLATES[0].notes);
  });

  it("去年の作業日を52週後（同じ曜日）にずらし、すでにある日は飛ばす", () => {
    const s = createDemoState();
    const { state, added } = copyLastYear(s, DEMO_TODAY, (i) => `c${i}`);
    // 2025-10-22(水) のりんごの収穫 → 2026-10-21(水) はもうあるので入らない
    expect(added.map((d) => `${formatShort(d.date)} ${d.task}`)).toEqual([
      "10/22(木) 選別・箱詰め",
      "10/23(金) 発送準備",
      "10/27(火) りんごの収穫",
      "10/29(木) 選別・箱詰め",
    ]);
    expect(state.days).toHaveLength(s.days.length + 4);
    // 2回押しても増えない
    expect(copyLastYear(state, DEMO_TODAY, (i) => `x${i}`).added).toHaveLength(0);
  });

  it("作業日を消すと、その日の回答と実績も消える", () => {
    const s = removeDay(createDemoState(), "d1");
    expect(s.answers.some((a) => a.dayId === "d1")).toBe(false);
    expect(s.records.some((r) => r.dayId === "d1")).toBe(false);
  });
});

describe("募集リンク", () => {
  it("募集ページから答えた人は、短期の働き手として「行けます」になる", () => {
    const s = joinFromRecruit(createDemoState(), "d7", " 新井 春 ", { id: "n1", token: "tok", at: "t" });
    expect(s.workers.at(-1)).toMatchObject({ id: "n1", name: "新井 春", kind: "短期", token: "tok" });
    expect(shortage(s, day(s, "d7"))).toBe(2);
  });

  it("LINEに貼る文に、日付・作業・不足人数・URLが入る", () => {
    const s = createDemoState();
    const msg = recruitMessage("やまなみ果樹園", day(s, "d7"), 3, "https://example.test/j/d7");
    expect(msg).toContain("10月14日(水) 梨の収穫");
    expect(msg).toContain("あと3人");
    expect(msg.endsWith("https://example.test/j/d7")).toBe(true);
  });
});

describe("実績と集計", () => {
  it("休けいを引いて分を出す。時刻がおかしいときは null", () => {
    expect(workedMinutes({ start: "08:00", end: "12:00", breakMin: 15 })).toBe(225);
    expect(workedMinutes({ start: "12:00", end: "08:00", breakMin: 0 })).toBeNull();
    expect(workedMinutes({ start: "08:00", end: "09:00", breakMin: 60 })).toBeNull();
    expect(workedMinutes({ start: "", end: "09:00", breakMin: 0 })).toBeNull();
  });

  it("月ごとに、働き手ごとの日数と時間を出し、CSVにする", () => {
    const rows = monthlySummary(createDemoState(), "2026-10");
    const suzuki = rows.find((r) => r.worker.name === "鈴木 一郎")!;
    // 10/2 りんご 6h + 10/6 梨 3h45m + 10/8 選別 6h + 10/10 りんご 6h
    expect(suzuki).toMatchObject({ days: 4, minutes: 360 + 225 + 360 + 360 });
    const csv = summaryCsv(rows);
    expect(csv.split("\n")[0]).toBe("名前,区分,出勤日数,働いた時間（時間）,働いた時間（分）");
    expect(csv).toContain("鈴木 一郎,短期,4,21.75,1305");
  });

  it("カンマを含む名前はCSVで囲む", () => {
    const s = createDemoState();
    s.workers[0] = { ...s.workers[0], name: "鈴木,一郎" };
    expect(summaryCsv(monthlySummary(s, "2026-10"))).toContain('"鈴木,一郎"');
  });
});

describe("区分ごとの確認しておくこと", () => {
  it("すべての区分に、確認項目がある", () => {
    for (const kind of WORKER_KINDS) expect(CHECKLIST[kind].length).toBeGreaterThan(0);
  });
});
