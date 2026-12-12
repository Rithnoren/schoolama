import { notFound } from "next/navigation";
import RecordDetails from "@/components/RecordDetails";
import { resultsData } from "@/lib/data";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ResultDetailsPage({ params }: PageProps) {
  const { id: rawId } = await params;
  const id = Number(rawId);

  if (!Number.isSafeInteger(id) || id < 1) {
    notFound();
  }

  const record = resultsData.find((item) => item.id === id);
  if (!record) {
    notFound();
  }

  return (
    <RecordDetails
      label="Result"
      title={record.studentName}
      subtitle={`${record.resultId} · ${record.subject}`}
      backHref="/results"
      record={record}
    />
  );
}
