import Announcement from "@/components/Announcement";
import EventCalendar from "@/components/EventCalendar";
import BigCalendar from "@/components/BigCalendar";
import { studentsData } from "@/lib/data";
import { requirePageRole } from "@/lib/server/authorization";

const StudentPage = async () => {
  await requirePageRole("student", "admin");
  return (
    <div className="flex flex-col gap-4 p-4 xl:flex-row">
      <section className="min-w-0 w-full xl:w-2/3">
        <h1 className="text-xl font-semibold">
          Schedule ({studentsData[0].className})
        </h1>
        <div className="mt-4 h-[680px]">
          <BigCalendar />
        </div>
      </section>
      <aside className="flex w-full flex-col gap-4 xl:w-1/3">
        <EventCalendar />
        <Announcement />
      </aside>
    </div>
  );
};

export default StudentPage;