"use client";

import { useState } from "react";
import { DayCard, RecruitPanel } from "@/components/DayCard";
import { Notice } from "@/components/ui";
import { formatShort } from "@/lib/dates";
import { DEMO_TODAY } from "@/lib/demo-data";
import { relativeLabel, shortage, shortDays, upcomingDays } from "@/lib/farm";
import { useFarm } from "@/lib/store";

const WEEK = 7;

export default function AdminHome() {
  const [state] = useFarm();
  const [recruitId, setRecruitId] = useState<string | null>(null);
  const today = DEMO_TODAY;
  const week = upcomingDays(state, today, WEEK);
  const shorts = shortDays(state, today, WEEK);
  const later = upcomingDays(state, today, 60).filter((d) => !week.includes(d));
  const recruitDay = state.days.find((d) => d.id === recruitId);

  return (
    <>
      <h1 className="text-xl font-bold">今週の作業と人手</h1>
      {shorts.length > 0 ? (
        <Notice tone="short">
          <b>
            {shorts
              .map((d) => `${relativeLabel(today, d.date)}の${formatShort(d.date)}は、あと${shortage(state, d)}人`)
              .join("。")}
            足りません。
          </b>
        </Notice>
      ) : (
        <Notice>
          <b>この1週間は、どの日も人数がそろっています。</b>
        </Notice>
      )}

      {recruitDay && <RecruitPanel state={state} day={recruitDay} onClose={() => setRecruitId(null)} />}

      <div className="flex flex-col gap-3">
        {week.map((d) => (
          <DayCard key={d.id} state={state} day={d} today={today} onRecruit={() => setRecruitId(d.id)} />
        ))}
        {week.length === 0 && <p className="text-muted">この1週間の作業日はありません。</p>}
      </div>

      {later.length > 0 && (
        <>
          <h2 className="mt-2 font-bold">その先の作業日</h2>
          <div className="flex flex-col gap-3">
            {later.map((d) => (
              <DayCard key={d.id} state={state} day={d} today={today} onRecruit={() => setRecruitId(d.id)} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
