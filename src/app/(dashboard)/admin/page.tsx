import { requirePageRole } from "@/lib/server/authorization";
import UserCard from "@/components/UserCard";
import CountChart from "@/components/CountChart";
import AttendanceChart from "@/components/AttendanceChart";
import FinanceChart from "@/components/FinanceChart";
import EventCalendar from "@/components/EventCalendar";
import Announcement from "@/components/Announcement";

const AdminPage = async () => {
  await requirePageRole("admin");
  return (
    <div className="flex flex-col gap-4 p-4 xl:flex-row">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <UserCard type="students" />
          <UserCard type="teacher" />
          <UserCard type="parent" />
          <UserCard type="staff" />
        </div>

        {/* MIDDLE CHARTS */}
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="h-[450px] w-full lg:w-1/3">
            <CountChart />
          </div>
          <div className="h-[450px] w-full lg:w-2/3">
            <AttendanceChart />
          </div>
        </div>

        {/* BOTTOM CHART */}
        <div className="h-[450px] w-full">
          <FinanceChart />
        </div>
      </div>

      <aside className="flex w-full flex-col gap-4 xl:w-[30%]">
        <EventCalendar />
        <Announcement />
      </aside>
    </div>
  );
};

export default AdminPage;
