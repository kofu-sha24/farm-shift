import type { Metadata } from "next";
import { RecruitPage } from "@/components/RecruitPage";

export const metadata: Metadata = { title: "お手伝いのお願い" };

export default async function Page({ params }: { params: Promise<{ dayId: string }> }) {
  const { dayId } = await params;
  return <RecruitPage dayId={dayId} />;
}
