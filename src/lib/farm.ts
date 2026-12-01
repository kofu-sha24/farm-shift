import { addDays, daysBetween, formatDuration, formatLong, monthOf, toMinutes } from "./dates";
import type { Answer, AnswerStatus, FarmState, Template, WorkDay, Worker, WorkerKind, WorkRecord } from "./types";

/**
 * 画面から使う計算と更新をまとめたファイル。
 * どれも「今の状態を受け取って、新しい状態や数字を返す」だけで、保存は store.ts が行う。
 */

// ---------- 人数の集計 ----------

/** 「行けます」と答えた人数（＝確定人数） */
export function confirmedCount(state: FarmState, dayId: string): number {
  return state.answers.filter((a) => a.dayId === dayId && a.status === "yes").length;
}

/** あと何人足りないか（0なら、そろっている） */
export function shortage(state: FarmState, day: WorkDay): number {
  return Math.max(0, day.need - confirmedCount(state, day.id));
}

export function sortDays(days: WorkDay[]): WorkDay[] {
  return [...days].sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
}

/** today から within 日以内（今日を含む）の作業日 */
export function upcomingDays(state: FarmState, today: string, within: number): WorkDay[] {
  return sortDays(
    state.days.filter((d) => {
      const n = daysBetween(today, d.date);
      return n >= 0 && n < within;
    }),
  );
}

/** 人が足りない作業日（近い順） */
export function shortDays(state: FarmState, today: string, within: number): WorkDay[] {
  return upcomingDays(state, today, within).filter((d) => shortage(state, d) > 0);
}

/** "今日" "明日" "3日後" */
export function relativeLabel(today: string, date: string): string {
  const n = daysBetween(today, date);
  if (n === 0) return "今日";
  if (n === 1) return "明日";
  if (n > 1) return `${n}日後`;
  return `${-n}日前`;
}

// ---------- 回答 ----------

export function answerOf(state: FarmState, dayId: string, workerId: string): Answer | undefined {
  return state.answers.find((a) => a.dayId === dayId && a.workerId === workerId);
}

/** 回答を入れる（同じ人の同じ日の回答は上書き） */
export function setAnswer(
  state: FarmState,
  dayId: string,
  workerId: string,
  status: AnswerStatus,
  at: string,
): FarmState {
  const rest = state.answers.filter((a) => !(a.dayId === dayId && a.workerId === workerId));
  return { ...state, answers: [...rest, { dayId, workerId, status, at }] };
}

// ---------- 作業日 ----------

let seq = 0;
/** 画面で新しく作るものの id */
export function newId(prefix: string): string {
  seq += 1;
  return `${prefix}-${Date.now().toString(36)}-${seq}`;
}

export function newToken(): string {
  const chars = "abcdefghijkmnpqrstuvwxyz23456789";
  let s = "";
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  for (const b of bytes) s += chars[b % chars.length];
  return s;
}

/** 前回その作業で必要だった人数（ひな形の人数より、こちらを初期値にする） */
export function lastNeedFor(state: FarmState, task: string): number | undefined {
  const same = sortDays(state.days.filter((d) => d.task === task));
  return same.length ? same[same.length - 1].need : undefined;
}

export function addDay(state: FarmState, template: Template, date: string, need: number, id: string): FarmState {
  const day: WorkDay = { ...template, notes: [...template.notes], id, date, need };
  return { ...state, days: [...state.days, day] };
}

export function updateDay(state: FarmState, day: WorkDay): FarmState {
  return { ...state, days: state.days.map((d) => (d.id === day.id ? day : d)) };
}

/** 作業日を消す。その日の回答と実績も消す */
export function removeDay(state: FarmState, dayId: string): FarmState {
  return {
    ...state,
    days: state.days.filter((d) => d.id !== dayId),
    answers: state.answers.filter((a) => a.dayId !== dayId),
    records: state.records.filter((r) => r.dayId !== dayId),
  };
}

/**
 * 去年の作業日を、今年の同じ曜日（52週後）にずらしてコピーする。
 * 今日より前の日と、同じ日・同じ作業がもうある日は飛ばす。
 */
export function copyLastYear(
  state: FarmState,
  today: string,
  makeId: (i: number) => string,
): { state: FarmState; added: WorkDay[] } {
  const added: WorkDay[] = [];
  sortDays(state.lastYear).forEach((ly) => {
    const date = addDays(ly.date, 364);
    if (date < today) return;
    const exists = [...state.days, ...added].some((d) => d.date === date && d.task === ly.task);
    if (exists) return;
    added.push({ ...ly, notes: [...ly.notes], id: makeId(added.length), date });
  });
  return { state: { ...state, days: [...state.days, ...added] }, added };
}

// ---------- 働き手 ----------

export function addWorker(
  state: FarmState,
  input: { name: string; kind: WorkerKind; contact: string },
  id: string,
  token: string,
): FarmState {
  const worker: Worker = { id, token, name: input.name.trim(), kind: input.kind, contact: input.contact.trim() };
  return { ...state, workers: [...state.workers, worker] };
}

/** 募集リンクから来た人を、短期の働き手として登録し「行けます」を入れる */
export function joinFromRecruit(
  state: FarmState,
  dayId: string,
  name: string,
  ids: { id: string; token: string; at: string },
): FarmState {
  const added = addWorker(state, { name, kind: "短期", contact: "" }, ids.id, ids.token);
  return setAnswer(added, dayId, ids.id, "yes", ids.at);
}

// ---------- 実績 ----------

/** 休けいを引いた、働いた分数。時刻がおかしいときは null */
export function workedMinutes(rec: Pick<WorkRecord, "start" | "end" | "breakMin">): number | null {
  if (!/^\d{1,2}:\d{2}$/.test(rec.start) || !/^\d{1,2}:\d{2}$/.test(rec.end)) return null;
  if (!Number.isFinite(rec.breakMin) || rec.breakMin < 0) return null;
  const m = toMinutes(rec.end) - toMinutes(rec.start) - rec.breakMin;
  return m > 0 ? m : null;
}

export function recordOf(state: FarmState, dayId: string, workerId: string): WorkRecord | undefined {
  return state.records.find((r) => r.dayId === dayId && r.workerId === workerId);
}

export function saveRecord(state: FarmState, rec: WorkRecord): FarmState {
  const rest = state.records.filter((r) => !(r.dayId === rec.dayId && r.workerId === rec.workerId));
  return { ...state, records: [...rest, rec] };
}

export type MonthRow = { worker: Worker; days: number; minutes: number };

/** 月ごとの、働き手ごとの出勤日数と時間（記録がある人だけ） */
export function monthlySummary(state: FarmState, month: string): MonthRow[] {
  const dayById = new Map(state.days.map((d) => [d.id, d]));
  return state.workers
    .map((worker) => {
      const recs = state.records.filter(
        (r) => r.workerId === worker.id && monthOf(dayById.get(r.dayId)?.date ?? "") === month,
      );
      const minutes = recs.reduce((sum, r) => sum + (workedMinutes(r) ?? 0), 0);
      return { worker, days: recs.length, minutes };
    })
    .filter((row) => row.days > 0);
}

/** 記録がある月（新しい順） */
export function recordMonths(state: FarmState): string[] {
  const dayById = new Map(state.days.map((d) => [d.id, d]));
  const set = new Set(state.records.map((r) => monthOf(dayById.get(r.dayId)?.date ?? "")).filter(Boolean));
  return [...set].sort().reverse();
}

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** 給与計算用のCSV（時間は小数2けた。分の列も付ける） */
export function summaryCsv(rows: MonthRow[]): string {
  const head = ["名前", "区分", "出勤日数", "働いた時間（時間）", "働いた時間（分）"];
  const body = rows.map((r) => [r.worker.name, r.worker.kind, r.days, (r.minutes / 60).toFixed(2), r.minutes]);
  return [head, ...body].map((line) => line.map(csvCell).join(",")).join("\n") + "\n";
}

// ---------- LINE の募集文 ----------

export function recruitMessage(farmName: string, day: WorkDay, short: number, url: string): string {
  return [
    `【${farmName}】お手伝いのお願い`,
    `${formatLong(day.date)} ${day.task}`,
    `時間: ${day.start}〜${day.end}`,
    `場所: ${day.place}`,
    `あと${short}人 来てほしいです。来られる方は、下のリンクから「行けます」を押してください。`,
    url,
  ].join("\n");
}

export function dayLength(day: WorkDay): string {
  return formatDuration(toMinutes(day.end) - toMinutes(day.start));
}
