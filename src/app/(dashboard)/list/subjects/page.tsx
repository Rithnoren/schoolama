"use client";

import Icon from "@/components/Icon";
import Link from "next/link";
import { useMemo, useState } from "react";
import Table from "@/components/Table";
import TableSearch from "@/components/tablesearch";
import Pagination, { usePagination } from "@/components/Pagination";
import { subjectsData } from "@/lib/data";
import { useAppRole } from "@/components/AppRoleProvider";

type Subject = {
  id: number;
  subjectId: string;
  name: string;
  teachers: string[];
};

const columns = [
  { header: "Subject", accessor: "name" },
  { header: "Subject ID", accessor: "subjectId" },
  { header: "Teachers", accessor: "teachers" },
  { header: "Actions", accessor: "actions", className: "text-right" },
];

const SubjectListPage = () => {
  const currentRole = useAppRole();
  const [search, setSearch] = useState("");
  const [sortAscending, setSortAscending] = useState(true);
  const { currentPage, setCurrentPage, pageSize, changePageSize } = usePagination();

  const filteredSubjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return subjectsData
      .filter((subject) =>
        [subject.name, subject.subjectId, subject.teachers.join(" ")]
          .join(" ")
          .toLowerCase()
          .includes(query),
      )
      .sort((a, b) =>
        sortAscending
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name),
      );
  }, [search, sortAscending]);

  const currentPageSubjects = filteredSubjects.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const renderRow = (subject: Subject) => (
    <tr
      key={subject.id}
      className="border-b border-slate-100 text-sm odd:bg-lamaPurpleLight even:bg-slate-50 hover:bg-slate-100"
    >
      <td className="px-2 py-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lamaSkyLight text-sm font-semibold text-slate-600"
          >
            {subject.name[0]}
          </span>
          <div className="min-w-0">
            <Link
              href={`/list/subjects/${subject.id}`}
              className="block truncate font-semibold text-slate-800 hover:text-violet-700 hover:underline focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"
            >
              {subject.name}
            </Link>
            <p className="truncate text-xs text-slate-500">
              {subject.teachers.length}{" "}
              {subject.teachers.length === 1 ? "teacher" : "teachers"}
            </p>
          </div>
        </div>
      </td>
      <td className="px-2 py-3">{subject.subjectId}</td>
      <td className="px-2 py-3">{subject.teachers.join(", ")}</td>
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
              aria-label={`Delete ${subject.name}`}
              title={`Delete ${subject.name}`}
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
        <h1 className="text-lg font-semibold">All Subjects</h1>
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
              aria-label="Filter subjects"
              title="Filter subjects"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="filter" className="h-[14px] w-[14px]" />
            </button>
            <button
              type="button"
              aria-label="Sort subjects"
              title="Sort subjects by name"
              onClick={() => setSortAscending((ascending) => !ascending)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="sort" className="h-[14px] w-[14px]" />
            </button>
            <button
              type="button"
              aria-label="Add subject"
              title="Add subject"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="add" className="h-[14px] w-[14px]" />
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[700px]">
          <Table<Subject>
            columns={columns}
            data={currentPageSubjects}
            renderRow={renderRow}
          />
        </div>
      </div>
      <Pagination
        currentPage={currentPage}
        totalItems={filteredSubjects.length}
        pageSize={pageSize}
        onPageSizeChange={changePageSize}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default SubjectListPage;
