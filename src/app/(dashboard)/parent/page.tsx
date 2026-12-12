
import Announcement from "@/components/Announcement";
import EventCalendar from "@/components/EventCalendar";
import BigCalendar from "@/components/BigCalendar";

const ParentPage = () => {
  return (
    <div className="flex flex-col gap-4 p-4 xl:flex-row">
      <main className="min-w-0 w-full xl:w-2/3">
        <h1 className="text-xl font-semibold">Schedule (John Doe)</h1>
        <div className="mt-4 h-[680px]">
          <BigCalendar />
        </div>
      </main>
      <aside className="flex w-full flex-col gap-4 xl:w-1/3">
        <Announcement />
      </aside>
    </div>
  );
};

export default ParentPage;