import Link from "next/link";
import { announcementsData } from "@/lib/data";

const announcementColors = [
  "bg-lamaYellowLight",
  "bg-lamaPurpleLight",
  "bg-lamaSkyLight",
];

type AnnouncementProps = {
  variant?: "default" | "card";
};

const Announcement = ({ variant = "default" }: AnnouncementProps) => {
  const isCard = variant === "card";

  return (
    <section
      aria-labelledby="announcements-title"
      className={
        isCard
          ? "rounded-xl bg-white p-4 shadow-sm"
          : "mt-4 border-t border-slate-200 pt-4"
      }
    >
      <header className="flex items-center justify-between">
        <h2 id="announcements-title" className="text-lg font-semibold">
          Announcements
        </h2>
        {isCard && (
          <Link
            href="/announcements"
            className="text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            View all
          </Link>
        )}
      </header>
      <div className="mt-2 flex flex-col gap-2">
        {announcementsData.slice(0, 3).map((announcement, index) => (
          <article
            key={announcement.id}
            className={`rounded-lg p-3 ${
              announcementColors[index % announcementColors.length]
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-800">
                {announcement.title}
              </h3>
              <time
                className="shrink-0 text-xs text-slate-500"
                dateTime={announcement.publishedAt}
              >
                {announcement.dateLabel}
              </time>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {announcement.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Announcement;