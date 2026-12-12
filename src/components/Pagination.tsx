"use client";

import { useState } from "react";

const ALL_ITEMS = Number.MAX_SAFE_INTEGER;

export function usePagination() {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const changePageSize = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  return { currentPage, setCurrentPage, pageSize, changePageSize };
}

type PaginationProps = {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

const Pagination = ({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const firstItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const lastItem = Math.min(currentPage * pageSize, totalItems);
  return (
    <nav
      aria-label="Pagination"
      className="flex w-full flex-wrap items-center justify-center gap-2 text-sm text-gray-600"
    >
      <label className="flex items-center gap-1 whitespace-nowrap text-xs">
        Rows per page
        <select
          value={pageSize}
          onChange={(event) => onPageSizeChange(Number(event.target.value))}
          className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs"
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={30}>30</option>
          <option value={50}>50</option>
          <option value={ALL_ITEMS}>All</option>
        </select>
      </label>
      <button
        type="button"
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className="rounded-md bg-lamaYellow px-3 py-2 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50"
      >
        Previous
      </button>
      <span className="whitespace-nowrap text-xs">
        Showing {firstItem}-{lastItem} of {totalItems}
      </span>
      <div className="flex items-center gap-1">
        {Array.from({ length: totalPages }, (_, index) => index + 1).map(
          (page) => (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              aria-current={currentPage === page ? "page" : undefined}
              aria-label={`Go to page ${page}`}
              className={`h-8 w-8 rounded-full text-xs font-medium ${
                currentPage === page
                  ? "bg-lamaSky text-slate-900"
                  : "hover:bg-slate-100"
              }`}
            >
              {page}
            </button>
          ),
        )}
      </div>
      <button
        type="button"
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className="rounded-md bg-lamaYellow px-3 py-2 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50"
      >
        Next
      </button>
    </nav>
  );
};

export default Pagination;