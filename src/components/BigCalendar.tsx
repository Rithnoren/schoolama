"use client";

import {
  Calendar,
  momentLocalizer,
  Views,
  type EventProps,
  type View,
} from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { calendarEvents, type CalendarEvent } from "@/lib/data";
import { useState } from "react";

const localizer = momentLocalizer(moment);

type BigCalendarProps = {
  events?: CalendarEvent[];
  variant?: "default" | "profile";
  initialDate?: Date;
};

const TeacherScheduleEvent = ({ event }: EventProps<CalendarEvent>) => (
  <div className="flex min-w-0 flex-col overflow-hidden">
    <span className="text-[10px] leading-tight text-slate-500">
      {moment(event.start).format("h:mm A")} -{" "}
      {moment(event.end).format("h:mm A")}
    </span>
    <span className="truncate text-xs font-medium leading-tight text-slate-800">
      {event.title}
    </span>
  </div>
);

const BigCalendar = ({
  events = calendarEvents,
  variant = "default",
  initialDate,
}: BigCalendarProps) => {
  const isProfileSchedule = variant === "profile";
  const [view, setView] = useState<View>(
    isProfileSchedule ? Views.DAY : Views.WORK_WEEK,
  );
  const [date, setDate] = useState(initialDate ?? new Date());

  const handleOnViewChange = (selectedView: View) => {
    setView(selectedView);
  };

  const minTime = new Date(date);
  minTime.setHours(8, 0, 0, 0);
  const maxTime = new Date(date);
  maxTime.setHours(17, 0, 0, 0);

  return (
    <Calendar<CalendarEvent>
      localizer={localizer}
      events={events}
      startAccessor="start"
      endAccessor="end"
      views={["work_week", "day"]}
      view={view}
      date={date}
      onNavigate={setDate}
      className={isProfileSchedule ? "profile-schedule-calendar" : undefined}
      components={
        isProfileSchedule ? { event: TeacherScheduleEvent } : undefined
      }
      style={{ height: "98%" }}
      onView={handleOnViewChange}
      min={minTime}
      max={maxTime}
      step={60}
      timeslots={1}
      formats={{
        dayFormat: "ddd",
        dayRangeHeaderFormat: ({ start, end }) => {
          if (moment(start).isSame(end, "day")) {
            return moment(start).format("dddd MMM D");
          }
          return `${moment(start).format("MMM D")} - ${moment(end).format("D")}`;
        },
      }}
      eventPropGetter={(event) => ({
        style: {
          backgroundColor: event.color,
          border: "none",
          borderRadius: 2,
          color: "#1F2937",
          padding: "4px 6px",
        },
      })}
    />
  );
};

export default BigCalendar;

