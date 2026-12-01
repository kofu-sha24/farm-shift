"use client";

import { useState } from "react";
import { btn, Card, CopyButton } from "@/components/ui";
import { formatDuration, formatShort, monthOf } from "@/lib/dates";
import { DEMO_TODAY } from "@/lib/demo-data";
import { monthlySummary, recordMonths, sortDays, summaryCsv, workedMinutes } from "@/lib/farm";
import { useFarm } from "@/lib/store";

export default function RecordsPage() {
  const [state] = useFarm();
  const months = recordMonths(state);
  const [chosen, setChosen] = useState<string | null>(null);
  const month = chosen ?? months[0] ?? monthOf(DEMO_TODAY);
  const rows = monthlySummary(state, month);
  const total = rows.reduce((s, r) => s + r.minutes, 0);
  const csv = summaryCsv(rows);
  const [y, m] = month.split("-").map(Number);
  const days = sortDays(state.days.filter((d) => monthOf(d.date) === month && d.date <= DEMO_TODAY));

  function download() {
    // Excel で文字化けしないよう、先頭に BOM を付ける
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `勤務時間_${month}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">
          {y}年{m}月の実績
        </h1>
        {months.length > 1 && (
          <select
            aria-label="月を選ぶ"
            className="min-h-11 rounded-lg border border-muted bg-surface px-2"
            value={month}
            onChange={(e) => setChosen(e.target.value)}
          >
            {months.map((mm) => (
              <option key={mm} value={mm}>
                {mm.replace("-", "年")}月
              </option>
            ))}
          </select>
        )}
      </div>

      <Card>
        {rows.length === 0 ? (
          <p className="text-muted">この月の記録はまだありません。</p>
        ) : (
          <table className="w-full border-collapse text-[15px]">
            <thead>
              <tr className="text-left text-sm text-muted">
                <th className="border-b border-track py-2 font-normal">名前（区分）</th>
                <th className="border-b border-track py-2 text-right font-normal whitespace-nowrap">日数</th>
                <th className="border-b border-track py-2 text-right font-normal whitespace-nowrap">働いた時間</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.worker.id}>
                  <td className="border-b border-track py-2">
                    {r.worker.name}
                    <span className="text-sm text-muted">（{r.worker.kind}）</span>
                  </td>
                  <td className="border-b border-track py-2 text-right whitespace-nowrap tabular-nums">{r.days}日</td>
                  <td className="border-b border-track py-2 text-right font-bold whitespace-nowrap tabular-nums">{formatDuration(r.minutes)}</td>
                </tr>
              ))}
              <tr>
                <td className="py-2 font-bold">合計</td>
                <td />
                <td className="py-2 text-right font-bold whitespace-nowrap tabular-nums">{formatDuration(total)}</td>
              </tr>
            </tbody>
          </table>
        )}
      </Card>

      {rows.length > 0 && (
        <Card>
          <b>給与計算用のCSV</b>
          <p className="text-sm text-muted">ダウンロードして表計算ソフトで開くか、コピーして貼り付けます。時間は休けいを引いたものです。</p>
          <textarea readOnly value={csv} rows={Math.min(8, rows.length + 2)} aria-label="CSV" className="w-full rounded-lg border border-muted bg-background p-2 font-mono text-xs" />
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" className={btn.main} onClick={download}>
              CSVをダウンロード
            </button>
            <CopyButton text={csv} label="CSVをコピー" />
          </div>
        </Card>
      )}

      <h2 className="mt-2 font-bold">日ごとの記録</h2>
      <div className="flex flex-col gap-2">
        {days.map((d) => {
          const recs = state.records.filter((r) => r.dayId === d.id);
          const sum = recs.reduce((s, r) => s + (workedMinutes(r) ?? 0), 0);
          return (
            <div key={d.id} className="flex justify-between gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-[15px]">
              <span>
                {formatShort(d.date)} {d.task}
              </span>
              <span className="text-muted tabular-nums">
                {recs.length ? `${recs.length}人・${formatDuration(sum)}` : d.date < DEMO_TODAY ? "記録なし" : "今日（記録待ち）"}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}
