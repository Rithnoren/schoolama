import Announcement from "@/components/Announcement";
import BigCalendar from "@/components/BigCalendar";
import { parentsData } from "@/lib/data";
import { requirePageRole } from "@/lib/server/authorization";

const ParentPage = async () => {
  await requirePageRole("parent", "admin");
  return (
    <div className="flex flex-col gap-4 p-4 xl:flex-row">
      <section className="min-w-0 w-full xl:w-2/3">
        <h1 className="text-xl font-semibold">
          Schedule ({parentsData[0].students[0]})
        </h1>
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

export default ParentPage;