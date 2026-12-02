/** 働き手の区分。在留資格などの法令の判断はアプリでは行わない（区分の表示だけ）。 */
export type WorkerKind = "家族" | "パート" | "短期" | "週末" | "技能実習" | "特定技能" | "留学生" | "近所の手伝い";

export const WORKER_KINDS: WorkerKind[] = ["家族", "パート", "短期", "週末", "技能実習", "特定技能", "留学生", "近所の手伝い"];

export type Worker = {
  id: string;
  name: string;
  kind: WorkerKind;
  /** LINE の名前や電話番号など。デモでは空でもよい */
  contact: string;
  /** 個別ページのURLに使う、推測しにくい文字列。ログインの代わり */
  token: string;
};

/** 作業日（いつ・何人・何の作業） */
export type WorkDay = {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  task: string;
  /** HH:MM */
  start: string;
  end: string;
  need: number;
  place: string;
  items: string;
  /** 当日の注意事項（やさしい日本語で1行ずつ） */
  notes: string[];
};

export type AnswerStatus = "yes" | "no";

export type Answer = {
  dayId: string;
  workerId: string;
  status: AnswerStatus;
  /** 回答した日時（ISO） */
  at: string;
};

/** 実績（はじめた時刻・おわった時刻・休けい） */
export type WorkRecord = {
  dayId: string;
  workerId: string;
  start: string;
  end: string;
  breakMin: number;
};

/** 作業のひな形。日付と人数だけ入れれば作業日になる */
export type Template = Omit<WorkDay, "id" | "date">;

export type FarmState = {
  version: 1;
  workers: Worker[];
  days: WorkDay[];
  answers: Answer[];
  records: WorkRecord[];
  templates: Template[];
  /** 去年の作業日（「去年の作業日をコピー」の元） */
  lastYear: WorkDay[];
};
