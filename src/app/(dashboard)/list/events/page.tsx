"use client";

import Icon from "@/components/Icon";
import Link from "next/link";
import { useMemo, useState } from "react";
import Table from "@/components/Table";
import TableSearch from "@/components/tablesearch";
import Pagination, { usePagination } from "@/components/Pagination";
import { eventsData } from "@/lib/data";
import { useAppRole } from "@/components/AppRoleProvider";

type SchoolEvent = {
  id: number;
  eventId: string;
  title: string;
  className: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
};

const columns = [
  { header: "Event Title", accessor: "title" },
  { header: "Class", accessor: "className" },
  { header: "Date", accessor: "date" },
  { header: "Start Time", accessor: "startTime" },
  { header: "End Time", accessor: "endTime" },
  { header: "Location", accessor: "location" },
  { header: "Actions", accessor: "actions", className: "text-right" },
];

const EventListPage = () => {
  const currentRole = useAppRole();
  const [search, setSearch] = useState("");
  const [sortAscending, setSortAscending] = useState(true);
  const { currentPage, setCurrentPage, pageSize, changePageSize } = usePagination();

  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return eventsData
      .filter((event) =>
        [
          event.title,
          event.eventId,
          event.className,
          event.date,
          event.startTime,
          event.endTime,
          event.location,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query),
      )
      .sort((a, b) =>
        sortAscending
          ? a.title.localeCompare(b.title)
          : b.title.localeCompare(a.title),
      );
  }, [search, sortAscending]);

  const currentPageEvents = filteredEvents.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const renderRow = (event: SchoolEvent) => (
    <tr
      key={event.id}
      className="border-b border-slate-100 text-sm odd:bg-lamaPurpleLight even:bg-slate-50 hover:bg-slate-100"
    >
      <td className="px-2 py-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lamaSkyLight text-sm font-semibold text-slate-600"
          >
            {event.title[0]}
          </span>
          <div className="min-w-0">
            <Link
              href={`/list/events/${event.id}`}
              className="block truncate font-semibold text-slate-800 hover:text-violet-700 hover:underline focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"
            >
              {event.title}
            </Link>
            <p className="truncate text-xs text-slate-500">{event.eventId}</p>
          </div>
        </div>
      </td>
      <td className="px-2 py-3">{event.className}</td>
      <td className="px-2 py-3">{event.date}</td>
      <td className="px-2 py-3">{event.startTime}</td>
      <td className="px-2 py-3">{event.endTime}</td>
      <td className="px-2 py-3">{event.location}</td>
      <td className="px-2 py-3">
        <div className="flex justify-end gap-2">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaSky text-slate-600"
          >
            <Icon name="edit" className="h-4 w-4" />
          </span>
          {currentRole === "admin" && (
            <button
              type="button"
              aria-label={`Delete ${event.title}`}
              title={`Delete ${event.title}`}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaPurple text-slate-600"
            >
              <Icon name="trash" className="h-4 w-4" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
        <h1 className="text-lg font-semibold">All Events</h1>
        <div className="flex w-full items-center justify-end gap-3 md:w-auto">
          <TableSearch
            value={search}
            onChange={(value) => {
              setSearch(value);
              setCurrentPage(1);
            }}
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Filter events"
              title="Filter events"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="filter" className="h-[14px] w-[14px]" />
            </button>
            <button
              type="button"
              aria-label="Sort events"
              title="Sort events by name"
              onClick={() => setSortAscending((ascending) => !ascending)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="sort" className="h-[14px] w-[14px]" />
            </button>
            <button
              type="button"
              aria-label="Add event"
              title="Add event"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="add" className="h-[14px] w-[14px]" />
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[1100px]">
          <Table<SchoolEvent>
            columns={columns}
            data={currentPageEvents}
            renderRow={renderRow}
          />
        </div>
      </div>
      <Pagination
        currentPage={currentPage}
        totalItems={filteredEvents.length}
        pageSize={pageSize}
        onPageSizeChange={changePageSize}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default EventListPage;
