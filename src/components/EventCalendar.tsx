"use client";

import { useState } from "react";
import ReactCalendar from "react-calendar";
import { eventsData } from "@/lib/data";

type ValuePiece = Date | null;
type Value = ValuePiece | [ValuePiece, ValuePiece];

const events = eventsData.slice(0, 3);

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
                {event.date} · {event.startTime} - {event.endTime}
              </p>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {event.location} · {event.className}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EventCalendar;