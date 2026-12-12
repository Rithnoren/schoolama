"use client";

import { useEffect, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { studentsData } from "@/lib/data";

const countAnimationDuration = 800;
const trackData = [{ name: "Track", value: 1 }];
const boysCount = studentsData.filter((student) => student.sex === "male").length;
const girlsCount = studentsData.filter(
  (student) => student.sex === "female",
).length;

const CountChart = () => {
  const [displayedCounts, setDisplayedCounts] = useState({ boys: 0, girls: 0 });

  useEffect(() => {
    const startTime = performance.now();
    let frameId = 0;

    const updateCounts = (currentTime: number) => {
      const progress = Math.min(
        (currentTime - startTime) / countAnimationDuration,
        1,
      );
      const easedProgress = 1 - Math.pow(1 - progress, 3);

      setDisplayedCounts({
        boys: Math.round(boysCount * easedProgress),
        girls: Math.round(girlsCount * easedProgress),
      });

      if (progress < 1) {
        frameId = requestAnimationFrame(updateCounts);
      }
    };

    frameId = requestAnimationFrame(updateCounts);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const totalStudents = boysCount + girlsCount;
  const ringData = (count: number, remainder: number) =>
    totalStudents > 0
      ? [
          { name: "Students", value: count },
          { name: "Remaining", value: remainder },
        ]
      : [
          { name: "Students", value: 0 },
          { name: "Remaining", value: 1 },
        ];
  const getPercentage = (count: number) =>
    totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0;
  const studentData = [
    {
      label: "Boys",
      count: boysCount,
      displayCount: displayedCounts.boys,
      color: "#C3EBFA",
    },
    {
      label: "Girls",
      count: girlsCount,
      displayCount: displayedCounts.girls,
      color: "#FAE27C",
    },
  ];

  return (
    <section
      aria-labelledby="student-count-title"
      className="flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm"
    >
      <header className="flex items-center justify-between">
        <h2 id="student-count-title" className="text-lg font-semibold">
          Students
        </h2>
        <span aria-hidden="true" className="text-sm font-bold text-slate-400">
          •••
        </span>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        <div
          aria-label={`Student gender distribution: ${studentData
            .map(({ label, count }) => `${label} ${getPercentage(count)} percent`)
            .join(", ")}`}
          className="relative h-52 w-52 max-w-full"
          role="img"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={trackData}
                dataKey="value"
                cx="50%"
                cy="50%"
                innerRadius="82%"
                outerRadius="96%"
                startAngle={90}
                endAngle={-270}
                isAnimationActive={false}
                stroke="none"
              >
                <Cell fill="#F1F1F1" />
              </Pie>
              <Pie
                data={ringData(boysCount, girlsCount)}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius="82%"
                outerRadius="96%"
                startAngle={90}
                endAngle={-270}
                isAnimationActive
                animationBegin={0}
                animationDuration={countAnimationDuration}
                animationEasing="ease-out"
                stroke="none"
              >
                <Cell fill="#C3EBFA" />
                <Cell fill="transparent" />
              </Pie>
              <Pie
                data={trackData}
                dataKey="value"
                cx="50%"
                cy="50%"
                innerRadius="56%"
                outerRadius="70%"
                startAngle={90}
                endAngle={-270}
                isAnimationActive={false}
                stroke="none"
              >
                <Cell fill="#F1F1F1" />
              </Pie>
              <Pie
                data={ringData(girlsCount, boysCount)}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius="56%"
                outerRadius="70%"
                startAngle={90}
                endAngle={-270}
                isAnimationActive
                animationBegin={0}
                animationDuration={countAnimationDuration}
                animationEasing="ease-out"
                stroke="none"
              >
                <Cell fill="#FAE27C" />
                <Cell fill="transparent" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 160 160"
          >
            <circle cx="73" cy="67" r="5" fill="#C3EBFA" />
            <path
              d="M68 76a5 5 0 0 1 10 0v19h-3v12h-4V95h-3z"
              fill="#C3EBFA"
            />
            <circle cx="90" cy="67" r="5" fill="#FAE27C" />
            <path
              d="M85 76a5 5 0 0 1 10 0v19h-3v12h-4V95h-3z"
              fill="#FAE27C"
            />
          </svg>
        </div>

        <div className="grid w-full max-w-64 grid-cols-2 gap-3">
          {studentData.map(({ label, count, displayCount, color }) => (
            <div key={label} className="flex flex-col items-center text-center">
              <span
                aria-hidden="true"
                className="mb-1 h-3 w-3 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span className="font-semibold">
                {displayCount.toLocaleString("en-US")}
              </span>
              <span className="text-xs text-slate-400">
                {label} ({getPercentage(count)}%)
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CountChart;
