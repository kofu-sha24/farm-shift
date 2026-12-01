import { DayDetail } from "@/components/DayDetail";

export default async function DayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DayDetail id={id} />;
}
