"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const financeData = [
  { month: "Jan", income: 1000, expense: 2400 },
  { month: "Feb", income: 3000, expense: 2000 },
  { month: "Mar", income: 2000, expense: 2300 },
  { month: "Apr", income: 2800, expense: 2000 },
  { month: "May", income: 1900, expense: 1300 },
  { month: "Jun", income: 2400, expense: 2500 },
  { month: "Jul", income: 3500, expense: 2100 },
  { month: "Aug", income: 2500, expense: 1100 },
  { month: "Sep", income: 3100, expense: 2000 },
  { month: "Oct", income: 2300, expense: 1400 },
  { month: "Nov", income: 3300, expense: 1200 },
  { month: "Dec", income: 3100, expense: 1100 },
];

const FinanceChart = () => {
  return (
    <section
      aria-labelledby="finance-chart-title"
      className="flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm"
    >
      <header className="flex items-center justify-between">
        <h2 id="finance-chart-title" className="text-lg font-semibold">
          Finance
        </h2>
      </header>

      <div
        aria-label="Monthly income and expense line chart from January to December"
        className="mt-4 min-h-0 flex-1"
        role="img"
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={financeData}
            margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
          >
            <CartesianGrid stroke="#E5E7EB" strokeDasharray="3 3" />
            <XAxis
              axisLine={false}
              dataKey="month"
              tickLine={false}
              tick={{ fill: "#94A3B8", fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              domain={[0, 3600]}
              ticks={[0, 900, 1800, 2700, 3600]}
              tickLine={false}
              tick={{ fill: "#94A3B8", fontSize: 12 }}
            />
            <Legend
              align="center"
              verticalAlign="top"
              iconType="circle"
              iconSize={8}
              wrapperStyle={{
                color: "#94A3B8",
                fontSize: "12px",
                paddingBottom: "12px",
              }}
            />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="income"
              name="Income"
              stroke="#C3EBFA"
              strokeWidth={3}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="expense"
              name="Expense"
              stroke="#CDBDFF"
              strokeWidth={3}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};

export default FinanceChart;