"use client";

import Icon from "@/components/Icon";
import Link from "next/link";
import { useMemo, useState } from "react";
import Table from "@/components/Table";
import TableSearch from "@/components/tablesearch";
import Pagination, { usePagination } from "@/components/Pagination";
import { resultsData } from "@/lib/data";
import { useAppRole } from "@/components/AppRoleProvider";

type Result = {
  id: number;
  resultId: string;
  studentName: string;
  studentId: string;
  subject: string;
  className: string;
  score: number;
  grade: string;
  examDate: string;
};

const columns = [
  { header: "Student", accessor: "studentName" },
  { header: "Subject", accessor: "subject" },
  { header: "Class", accessor: "className" },
  { header: "Score", accessor: "score" },
  { header: "Grade", accessor: "grade" },
  { header: "Exam Date", accessor: "examDate" },
  { header: "Actions", accessor: "actions", className: "text-right" },
];

const ResultsPage = () => {
  const currentRole = useAppRole();
  const [search, setSearch] = useState("");
  const [sortAscending, setSortAscending] = useState(true);
  const { currentPage, setCurrentPage, pageSize, changePageSize } = usePagination();

  const filteredResults = useMemo(() => {
    const query = search.trim().toLowerCase();
    return resultsData
      .filter((result) =>
        [
          result.resultId,
          result.studentName,
          result.studentId,
          result.subject,
          result.className,
          String(result.score),
          result.grade,
          result.examDate,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query),
      )
      .sort((a, b) =>
        sortAscending
          ? a.studentName.localeCompare(b.studentName)
          : b.studentName.localeCompare(a.studentName),
      );
  }, [search, sortAscending]);

  const currentPageResults = filteredResults.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const renderRow = (result: Result) => (
    <tr
      key={result.id}
      className="border-b border-slate-100 text-sm odd:bg-lamaPurpleLight even:bg-slate-50 hover:bg-slate-100"
    >
      <td className="px-2 py-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lamaSkyLight text-sm font-semibold text-slate-600"
          >
            {result.studentName
              .split(" ")
              .map((part) => part[0])
              .join("")}
          </span>
          <div className="min-w-0">
            <Link
              href={`/results/${result.id}`}
              className="block truncate font-semibold text-slate-800 hover:text-violet-700 hover:underline focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"
            >
              {result.studentName}
            </Link>
            <p className="truncate text-xs text-slate-500">
              {result.studentId} · {result.resultId}
            </p>
          </div>
        </div>
      </td>
      <td className="px-2 py-3">{result.subject}</td>
      <td className="px-2 py-3">{result.className}</td>
      <td className="px-2 py-3">{result.score}%</td>
      <td className="px-2 py-3">
        <span className="rounded-full bg-lamaSkyLight px-2 py-1 text-xs font-semibold text-slate-700">
          {result.grade}
        </span>
      </td>
      <td className="px-2 py-3">{result.examDate}</td>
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
              aria-label={`Delete ${result.studentName}'s ${result.subject} result`}
              title={`Delete ${result.studentName}'s ${result.subject} result`}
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
        <h1 className="text-lg font-semibold">Results</h1>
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
              aria-label="Filter results"
              title="Filter results"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="filter" className="h-[14px] w-[14px]" />
            </button>
            <button
              type="button"
              aria-label="Sort results"
              title="Sort results by student name"
              onClick={() => setSortAscending((ascending) => !ascending)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="sort" className="h-[14px] w-[14px]" />
            </button>
            <button
              type="button"
              aria-label="Add result"
              title="Add result"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="add" className="h-[14px] w-[14px]" />
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[1100px]">
          <Table<Result>
            columns={columns}
            data={currentPageResults}
            renderRow={renderRow}
          />
        </div>
      </div>
      <Pagination
        currentPage={currentPage}
        totalItems={filteredResults.length}
        pageSize={pageSize}
        onPageSizeChange={changePageSize}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default ResultsPage;
