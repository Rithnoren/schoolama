"use client";

import Icon from "@/components/Icon";
import Link from "next/link";
import { useMemo, useState } from "react";
import Table from "@/components/Table";
import TableSearch from "@/components/tablesearch";
import Pagination, { usePagination } from "@/components/Pagination";
import { classesData } from "@/lib/data";
import { useAppRole } from "@/components/AppRoleProvider";

type SchoolClass = {
  id: number;
  classId: string;
  name: string;
  grade: string;
  supervisor: string;
  students: string[];
};

const columns = [
  { header: "Class", accessor: "name" },
  { header: "Capacity", accessor: "capacity" },
  { header: "Grade", accessor: "grade" },
  { header: "Supervisor", accessor: "supervisor" },
  { header: "Students", accessor: "students" },
  { header: "Actions", accessor: "actions", className: "text-right" },
];

const ClassListPage = () => {
  const currentRole = useAppRole();
  const [search, setSearch] = useState("");
  const [sortAscending, setSortAscending] = useState(true);
  const { currentPage, setCurrentPage, pageSize, changePageSize } = usePagination();

  const filteredClasses = useMemo(() => {
    const query = search.trim().toLowerCase();
    return classesData
      .filter((schoolClass) =>
        [
          schoolClass.name,
          schoolClass.classId,
          schoolClass.grade,
          schoolClass.supervisor,
          schoolClass.students.join(" "),
        ]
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

  const currentPageClasses = filteredClasses.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const renderRow = (schoolClass: SchoolClass) => (
    <tr
      key={schoolClass.id}
      className="border-b border-slate-100 text-sm odd:bg-lamaPurpleLight even:bg-slate-50 hover:bg-slate-100"
    >
      <td className="px-2 py-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lamaSkyLight text-sm font-semibold text-slate-600"
          >
            {schoolClass.name}
          </span>
          <div className="min-w-0">
            <Link
              href={`/list/classes/${schoolClass.id}`}
              className="block truncate font-semibold text-slate-800 hover:text-violet-700 hover:underline focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"
            >
              Class {schoolClass.name}
            </Link>
            <p className="truncate text-xs text-slate-500">
              {schoolClass.classId}
            </p>
          </div>
        </div>
      </td>
      <td className="px-2 py-3">{schoolClass.students.length}</td>
      <td className="px-2 py-3">Grade {schoolClass.grade}</td>
      <td className="px-2 py-3">{schoolClass.supervisor}</td>
      <td className="px-2 py-3">
        {schoolClass.students.length}: {schoolClass.students.join(", ")}
      </td>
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
              aria-label={`Delete class ${schoolClass.name}`}
              title={`Delete class ${schoolClass.name}`}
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
        <h1 className="text-lg font-semibold">All Classes</h1>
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
              aria-label="Filter classes"
              title="Filter classes"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="filter" className="h-[14px] w-[14px]" />
            </button>
            <button
              type="button"
              aria-label="Sort classes"
              title="Sort classes by name"
              onClick={() => setSortAscending((ascending) => !ascending)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="sort" className="h-[14px] w-[14px]" />
            </button>
            <button
              type="button"
              aria-label="Add class"
              title="Add class"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="add" className="h-[14px] w-[14px]" />
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[900px]">
          <Table<SchoolClass>
            columns={columns}
            data={currentPageClasses}
            renderRow={renderRow}
          />
        </div>
      </div>
      <Pagination
        currentPage={currentPage}
        totalItems={filteredClasses.length}
        pageSize={pageSize}
        onPageSizeChange={changePageSize}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default ClassListPage;
