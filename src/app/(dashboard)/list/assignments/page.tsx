"use client";

import Icon from "@/components/Icon";
import Link from "next/link";
import { useMemo, useState } from "react";
import Table from "@/components/Table";
import TableSearch from "@/components/tablesearch";
import Pagination, { usePagination } from "@/components/Pagination";
import { assignmentsData } from "@/lib/data";
import { useAppRole } from "@/components/AppRoleProvider";

type Assignment = {
  id: number;
  assignmentId: string;
  title: string;
  subject: string;
  className: string;
  teacher: string;
  dueDate: string;
};

const columns = [
  { header: "Assignment", accessor: "title" },
  { header: "Subject", accessor: "subject" },
  { header: "Class", accessor: "className" },
  { header: "Teacher", accessor: "teacher" },
  { header: "Due Date", accessor: "dueDate" },
  { header: "Actions", accessor: "actions", className: "text-right" },
];

const AssignmentListPage = () => {
  const currentRole = useAppRole();
  const [search, setSearch] = useState("");
  const [sortAscending, setSortAscending] = useState(true);
  const { currentPage, setCurrentPage, pageSize, changePageSize } = usePagination();

  const filteredAssignments = useMemo(() => {
    const query = search.trim().toLowerCase();
    return assignmentsData
      .filter((assignment) =>
        [
          assignment.title,
          assignment.assignmentId,
          assignment.subject,
          assignment.className,
          assignment.teacher,
          assignment.dueDate,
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

  const currentPageAssignments = filteredAssignments.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const renderRow = (assignment: Assignment) => (
    <tr
      key={assignment.id}
      className="border-b border-slate-100 text-sm odd:bg-lamaPurpleLight even:bg-slate-50 hover:bg-slate-100"
    >
      <td className="px-2 py-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lamaSkyLight text-sm font-semibold text-slate-600"
          >
            {assignment.title[0]}
          </span>
          <div className="min-w-0">
            <Link
              href={`/list/assignments/${assignment.id}`}
              className="block truncate font-semibold text-slate-800 hover:text-violet-700 hover:underline focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"
            >
              {assignment.title}
            </Link>
            <p className="truncate text-xs text-slate-500">
              {assignment.assignmentId}
            </p>
          </div>
        </div>
      </td>
      <td className="px-2 py-3">{assignment.subject}</td>
      <td className="px-2 py-3">{assignment.className}</td>
      <td className="px-2 py-3">{assignment.teacher}</td>
      <td className="px-2 py-3">{assignment.dueDate}</td>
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
              aria-label={`Delete ${assignment.title}`}
              title={`Delete ${assignment.title}`}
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
        <h1 className="text-lg font-semibold">All Assignments</h1>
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
              aria-label="Filter assignments"
              title="Filter assignments"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="filter" className="h-[14px] w-[14px]" />
            </button>
            <button
              type="button"
              aria-label="Sort assignments"
              title="Sort assignments by title"
              onClick={() => setSortAscending((ascending) => !ascending)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="sort" className="h-[14px] w-[14px]" />
            </button>
            <button
              type="button"
              aria-label="Add assignment"
              title="Add assignment"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="add" className="h-[14px] w-[14px]" />
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[1000px]">
          <Table<Assignment>
            columns={columns}
            data={currentPageAssignments}
            renderRow={renderRow}
          />
        </div>
      </div>
      <Pagination
        currentPage={currentPage}
        totalItems={filteredAssignments.length}
        pageSize={pageSize}
        onPageSizeChange={changePageSize}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default AssignmentListPage;
