import type { Metadata } from "next";
import { WorkerPage } from "@/components/WorkerPage";

export const metadata: Metadata = { title: "わたしのページ" };

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <WorkerPage token={token} />;
}
