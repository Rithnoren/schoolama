"use client";

import Icon from "@/components/Icon";
import Link from "next/link";
import { useMemo, useState } from "react";
import Table from "@/components/Table";
import TableSearch from "@/components/tablesearch";
import Pagination, { usePagination } from "@/components/Pagination";
import { lessonsData } from "@/lib/data";
import { useAppRole } from "@/components/AppRoleProvider";

type Lesson = {
  id: number;
  lessonId: string;
  subject: string;
  className: string;
  teacher: string;
  date: string;
  time: string;
};

const columns = [
  { header: "Subject", accessor: "subject" },
  { header: "Class", accessor: "className" },
  { header: "Teacher", accessor: "teacher" },
  { header: "Date", accessor: "date" },
  { header: "Time", accessor: "time" },
  { header: "Actions", accessor: "actions", className: "text-right" },
];

const LessonListPage = () => {
  const currentRole = useAppRole();
  const [search, setSearch] = useState("");
  const [sortAscending, setSortAscending] = useState(true);
  const { currentPage, setCurrentPage, pageSize, changePageSize } = usePagination();

  const filteredLessons = useMemo(() => {
    const query = search.trim().toLowerCase();
    return lessonsData
      .filter((lesson) =>
        [
          lesson.subject,
          lesson.lessonId,
          lesson.className,
          lesson.teacher,
          lesson.date,
          lesson.time,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query),
      )
      .sort((a, b) =>
        sortAscending
          ? a.subject.localeCompare(b.subject)
          : b.subject.localeCompare(a.subject),
      );
  }, [search, sortAscending]);

  const currentPageLessons = filteredLessons.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const renderRow = (lesson: Lesson) => (
    <tr
      key={lesson.id}
      className="border-b border-slate-100 text-sm odd:bg-lamaPurpleLight even:bg-slate-50 hover:bg-slate-100"
    >
      <td className="px-2 py-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lamaSkyLight text-sm font-semibold text-slate-600"
          >
            {lesson.subject[0]}
          </span>
          <div className="min-w-0">
            <Link
              href={`/list/lessons/${lesson.id}`}
              className="block truncate font-semibold text-slate-800 hover:text-violet-700 hover:underline focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"
            >
              {lesson.subject}
            </Link>
            <p className="truncate text-xs text-slate-500">{lesson.lessonId}</p>
          </div>
        </div>
      </td>
      <td className="px-2 py-3">{lesson.className}</td>
      <td className="px-2 py-3">{lesson.teacher}</td>
      <td className="px-2 py-3">{lesson.date}</td>
      <td className="px-2 py-3">{lesson.time}</td>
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
              aria-label={`Delete ${lesson.subject} lesson`}
              title={`Delete ${lesson.subject} lesson`}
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
        <h1 className="text-lg font-semibold">All Lessons</h1>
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
              aria-label="Filter lessons"
              title="Filter lessons"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="filter" className="h-[14px] w-[14px]" />
            </button>
            <button
              type="button"
              aria-label="Sort lessons"
              title="Sort lessons by subject"
              onClick={() => setSortAscending((ascending) => !ascending)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="sort" className="h-[14px] w-[14px]" />
            </button>
            <button
              type="button"
              aria-label="Add lesson"
              title="Add lesson"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="add" className="h-[14px] w-[14px]" />
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[1000px]">
          <Table<Lesson>
            columns={columns}
            data={currentPageLessons}
            renderRow={renderRow}
          />
        </div>
      </div>
      <Pagination
        currentPage={currentPage}
        totalItems={filteredLessons.length}
        pageSize={pageSize}
        onPageSizeChange={changePageSize}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default LessonListPage;
