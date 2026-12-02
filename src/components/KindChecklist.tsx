import { CHECKLIST, CHECKLIST_NOTE } from "@/lib/checklist";
import type { WorkerKind } from "@/lib/types";

function Items({ kind }: { kind: WorkerKind }) {
  return (
    <>
      <ul className="list-disc pl-5 text-sm">
        {CHECKLIST[kind].map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="text-xs text-muted">{CHECKLIST_NOTE}</p>
    </>
  );
}

/** 区分を選んだときに出す「確認しておくこと」 */
export function KindChecklist({ kind }: { kind: WorkerKind }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-demo-line bg-demo p-3 text-demo-ink">
      <b className="text-sm">「{kind}」で確認しておくこと</b>
      <Items kind={kind} />
    </div>
  );
}

/** 一覧の中では、開いたときだけ見せる */
export function KindChecklistToggle({ kind }: { kind: WorkerKind }) {
  return (
    <details className="rounded-lg border border-line px-3 py-2">
      <summary className="min-h-8 cursor-pointer text-sm">確認しておくこと（{CHECKLIST[kind].length}つ）</summary>
      <div className="mt-1 flex flex-col gap-1">
        <Items kind={kind} />
      </div>
    </details>
  );
}
