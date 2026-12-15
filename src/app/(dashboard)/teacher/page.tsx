import Announcement from "@/components/Announcement";
import BigCalendar from "@/components/BigCalendar";
import { requirePageRole } from "@/lib/server/authorization";

const TeacherPage = async () => {
  await requirePageRole("teacher", "admin");
  return (
    <div className="flex flex-col gap-4 p-4 xl:flex-row">
      <section className="min-w-0 w-full xl:w-2/3">
        <h1 className="text-xl font-semibold">Schedule</h1>
        <div className="mt-4 h-[680px]">
          <BigCalendar />
        </div>
      </section>
      <aside className="flex w-full flex-col gap-4 xl:w-1/3">
        <Announcement />
      </aside>
    </div>
  );
};

export default TeacherPage;