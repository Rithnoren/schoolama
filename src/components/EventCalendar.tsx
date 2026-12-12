"use client";

import { useState } from "react";
import ReactCalendar from "react-calendar";
import Announcement from "@/components/Announcement";

type ValuePiece = Date | null;
type Value = ValuePiece | [ValuePiece, ValuePiece];

// TEMPORARY
const events = [
  {
    id: 1,
    title: "Event 1",
    date: new Date(2023, 5, 10),
    Time: "10:00 AM - 11:00 AM",
    description: "Description for Event 1",
  },
  {
    id: 2,
    title: "Event 2",
    date: new Date(2023, 5, 15),
    Time: "2:00 PM - 3:00 PM",
    description: "Description for Event 2",
  },
  {
    id: 3,
    title: "Event 3",
    date: new Date(2023, 5, 20),
    Time: "1:00 PM - 2:00 PM",
    description: "Description for Event 3",
  }
];

const EventCalendar = () => {
  const [value, onChange] = useState<Value>(new Date());

  return (
    <div className="event-calendar-card w-full rounded-2xl bg-white p-4 shadow-sm">
      <ReactCalendar locale="en-US" onChange={onChange} value={value} />
      <div className="flex flex-col gap-2 mt-4">
        <h2 className="text-lg font-semibold">Events</h2>
        {events.map((event) => (
          <div
            key={event.id}
            className="rounded-lg border-2 bg-white p-3"
            style={{
              borderColor:
                event.id % 2 === 1
                  ? "var(--lama-sky)"
                  : "var(--lama-purple)",
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-800">
                {event.title}
              </h3>
              <p className="shrink-0 whitespace-nowrap text-right text-[11px] leading-5 text-slate-500">
                {event.date.toLocaleDateString()} · {event.Time}
              </p>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {event.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EventCalendar;