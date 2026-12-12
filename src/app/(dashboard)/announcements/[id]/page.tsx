import { notFound } from "next/navigation";
import RecordDetails from "@/components/RecordDetails";
import { announcementsData } from "@/lib/data";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AnnouncementDetailsPage({ params }: PageProps) {
  const { id: rawId } = await params;
  const id = Number(rawId);

  if (!Number.isSafeInteger(id) || id < 1) {
    notFound();
  }

  const record = announcementsData.find((item) => item.id === id);
  if (!record) {
    notFound();
  }

  return (
    <RecordDetails
      label="Announcement"
      title={record.title}
      subtitle={`${record.announcementId} · ${record.dateLabel}`}
      backHref="/announcements"
      record={record}
    />
  );
}
