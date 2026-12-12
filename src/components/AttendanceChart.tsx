"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const attendanceData = [
  { day: "Mon", present: 60, absent: 50 },
  { day: "Tue", present: 70, absent: 60 },
  { day: "Wed", present: 90, absent: 75 },
  { day: "Thu", present: 65, absent: 70 },
  { day: "Fri", present: 60, absent: 55 },
];

const AttendanceChart = () => {
  return (
    <section
      aria-labelledby="attendance-chart-title"
      className="flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm"
    >
      <header className="flex items-center justify-between">
        <h2 id="attendance-chart-title" className="text-lg font-semibold">
          Attendance
        </h2>
      </header>

      <div
        aria-label="Weekly attendance chart showing present and absent students Monday through Friday"
        className="mt-4 min-h-0 flex-1"
        role="img"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={attendanceData}
            margin={{ top: 8, right: 8, bottom: 0, left: -16 }}
          >
            <CartesianGrid
              stroke="#E5E7EB"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              axisLine={false}
              dataKey="day"
              tickLine={false}
              tick={{ fill: "#94A3B8", fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tickLine={false}
              tick={{ fill: "#94A3B8", fontSize: 12 }}
            />
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={{
                color: "#94A3B8",
                fontSize: "12px",
                paddingBottom: "12px",
              }}
            />
            <Tooltip />
            <Bar
              dataKey="present"
              name="Present"
              fill="#FAE27C"
              maxBarSize={20}
              radius={[5, 5, 0, 0]}
            />
            <Bar
              dataKey="absent"
              name="Absent"
              fill="#C3EBFA"
              maxBarSize={20}
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};

export default AttendanceChart;