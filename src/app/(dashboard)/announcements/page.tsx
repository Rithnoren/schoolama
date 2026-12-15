"use client";

import Icon from "@/components/Icon";
import Link from "next/link";
import { useMemo, useState } from "react";
import Table from "@/components/Table";
import TableSearch from "@/components/tablesearch";
import Pagination, { usePagination } from "@/components/Pagination";
import { announcementsData } from "@/lib/data";
import { useAppRole } from "@/components/AppRoleProvider";

type AnnouncementItem = {
  id: number;
  announcementId: string;
  title: string;
  className: string;
  publishedAt: string;
  dateLabel: string;
  description: string;
};

const columns = [
  { header: "Announcement", accessor: "title" },
  { header: "Class", accessor: "className" },
  { header: "Description", accessor: "description" },
  { header: "Date", accessor: "publishedAt" },
  { header: "Actions", accessor: "actions", className: "text-right" },
];

const AnnouncementsPage = () => {
  const currentRole = useAppRole();
  const [search, setSearch] = useState("");
  const [newestFirst, setNewestFirst] = useState(true);
  const { currentPage, setCurrentPage, pageSize, changePageSize } = usePagination();

  const filteredAnnouncements = useMemo(() => {
    const query = search.trim().toLowerCase();
    return announcementsData
      .filter((announcement) =>
        [
          announcement.title,
          announcement.announcementId,
          announcement.className,
          announcement.description,
          announcement.dateLabel,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query),
      )
      .sort((a, b) =>
        newestFirst
          ? b.publishedAt.localeCompare(a.publishedAt)
          : a.publishedAt.localeCompare(b.publishedAt),
      );
  }, [search, newestFirst]);

  const currentPageAnnouncements = filteredAnnouncements.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const renderRow = (announcement: AnnouncementItem) => (
    <tr
      key={announcement.id}
      className="border-b border-slate-100 text-sm odd:bg-lamaPurpleLight even:bg-slate-50 hover:bg-slate-100"
    >
      <td className="px-2 py-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lamaSkyLight text-sm font-semibold text-slate-600"
          >
            {announcement.title[0]}
          </span>
          <div className="min-w-0">
            <Link
              href={`/announcements/${announcement.id}`}
              className="block truncate font-semibold text-slate-800 hover:text-violet-700 hover:underline focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"
            >
              {announcement.title}
            </Link>
            <p className="truncate text-xs text-slate-500">
              {announcement.announcementId}
            </p>
          </div>
        </div>
      </td>
      <td className="px-2 py-3">{announcement.className}</td>
      <td className="max-w-[420px] px-2 py-3 text-slate-600">
        <p className="line-clamp-2">{announcement.description}</p>
      </td>
      <td className="px-2 py-3">{announcement.dateLabel}</td>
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
              aria-label={`Delete ${announcement.title}`}
              title={`Delete ${announcement.title}`}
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
        <h1 className="text-lg font-semibold">All Announcements</h1>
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
              aria-label="Filter announcements"
              title="Filter announcements"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="filter" className="h-[14px] w-[14px]" />
            </button>
            <button
              type="button"
              aria-label="Sort announcements"
              title="Toggle announcement date order"
              onClick={() => setNewestFirst((current) => !current)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="sort" className="h-[14px] w-[14px]" />
            </button>
            <button
              type="button"
              aria-label="Add announcement"
              title="Add announcement"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="add" className="h-[14px] w-[14px]" />
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[1100px]">
          <Table<AnnouncementItem>
            columns={columns}
            data={currentPageAnnouncements}
            renderRow={renderRow}
          />
        </div>
      </div>
      <Pagination
        currentPage={currentPage}
        totalItems={filteredAnnouncements.length}
        pageSize={pageSize}
        onPageSizeChange={changePageSize}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default AnnouncementsPage;
