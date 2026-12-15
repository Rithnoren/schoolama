"use client";

import Icon from "@/components/Icon";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import FormModal from "@/components/FormModal";
import type { StudentFormValues } from "@/modules/students/schemas";
import type { Student } from "@/modules/students/types";
import Table from "@/components/Table";
import TableSearch from "@/components/tablesearch";
import Pagination, { usePagination } from "@/components/Pagination";
import { useAppRole } from "@/components/AppRoleProvider";
import { apiRequest } from "@/lib/client/apiRequest";

const StudentForm = dynamic(
  () => import("@/modules/students/components/StudentForm"),
  {
    loading: () => (
      <p role="status" className="p-4 text-sm text-slate-500">
        Loading student form...
      </p>
    ),
  },
);

type StudentModalState =
  | { kind: "form"; mode: "create" }
  | { kind: "form"; mode: "edit"; student: Student }
  | { kind: "delete"; student: Student }
  | null;

const columns = [
  { header: "Info", accessor: "info" },
  { header: "Student ID", accessor: "studentId" },
  { header: "Grade", accessor: "grade" },
  { header: "Class", accessor: "className" },
  { header: "Phone", accessor: "phone" },
  { header: "Address", accessor: "address" },
  { header: "Actions", accessor: "actions", className: "text-right" },
];

const StudentListPage = () => {
  const currentRole = useAppRole();
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [sortAscending, setSortAscending] = useState(true);
  const { currentPage, setCurrentPage, pageSize, changePageSize } = usePagination();
  const [modal, setModal] = useState<StudentModalState>(null);
  const [isFormDirty, setIsFormDirty] = useState(false);
  const [addNotice, setAddNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      apiRequest<Student[]>("/api/students", { signal: controller.signal }),
      apiRequest<{ id: string; name: string }[]>("/api/teachers", { signal: controller.signal }),
    ]).then(([students, teachers]) => {
      setStudents(students);
      setTeachers(teachers);
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) setError(error instanceof Error ? error.message : "Unable to load students.");
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, []);

  const closeModal = () => {
    setModal(null);
    setIsFormDirty(false);
  };

  const openAddModal = () => {
    setAddNotice("");
    setError("");
    setIsFormDirty(false);
    setModal({ kind: "form", mode: "create" });
  };

  const openEditModal = (student: Student) => {
    setAddNotice("");
    setError("");
    setIsFormDirty(false);
    setModal({ kind: "form", mode: "edit", student });
  };

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return students
      .filter((student) =>
        [
          student.name,
          student.email,
          student.studentId,
          student.grade,
          student.className,
          student.phone,
          student.address,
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
  }, [students, search, sortAscending]);

  const saveStudent = async (values: StudentFormValues, student?: Student) => {
    try {
      setError("");
      const saved = await apiRequest<Student>(
        student ? `/api/students/${student.id}` : "/api/students",
        {
          method: student ? "PUT" : "POST",
          body: JSON.stringify({
            ...values,
            classCapacity: values.classCapacity ? Number(values.classCapacity) : undefined,
          }),
        },
      );
      const updated = student
        ? students.map((item) => item.id === student.id ? saved : item)
        : [...students, saved];
      const sorted = [...updated].sort((a, b) =>
        sortAscending ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name),
      );
      setStudents(updated);
      setSearch("");
      setCurrentPage(Math.floor(sorted.findIndex((item) => item.id === saved.id) / pageSize) + 1);
      setAddNotice(`${saved.name} was ${student ? "updated" : "added"}.`);
      closeModal();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to save student.");
    }
  };

  const handleDeleteStudent = async (student: Student) => {
    setDeleting(true);
    setError("");
    try {
      await apiRequest<void>(`/api/students/${student.id}`, { method: "DELETE" });
      setStudents((items) => items.filter((item) => item.id !== student.id));
      setCurrentPage((page) => Math.min(page, Math.max(1, Math.ceil((filteredStudents.length - 1) / pageSize))));
      setAddNotice(`${student.name} was deleted.`);
      closeModal();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to delete student.");
    } finally {
      setDeleting(false);
    }
  };

  const currentPageStudents = filteredStudents.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const renderRow = (student: Student) => (
    <tr
      key={student.id}
      className="border-b border-slate-100 text-sm odd:bg-lamaPurpleLight even:bg-slate-50 hover:bg-slate-100"
    >
      <td className="px-2 py-3">
        <div className="flex items-center gap-3">
          <span
            role="img"
            aria-label={`${student.name} profile`}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cover bg-center text-xs font-semibold text-slate-600 ${
              student.photo ? "" : "bg-lamaSkyLight"
            }`}
            style={
              student.photo
                ? { backgroundImage: `url("${student.photo}")` }
                : undefined
            }
          >
            {!student.photo &&
              student.name
                .split(" ")
                .map((part) => part[0])
                .join("")}
          </span>
          <div className="min-w-0">
            <Link
              href={`/list/students/${student.id}`}
              className="block truncate font-semibold text-slate-800 hover:text-violet-700 hover:underline focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"
            >
              {student.name}
            </Link>
            <p className="truncate text-xs text-slate-500">{student.email}</p>
          </div>
        </div>
      </td>
      <td className="px-2 py-3">{student.studentId}</td>
      <td className="px-2 py-3">{student.grade}</td>
      <td className="px-2 py-3">{student.className}</td>
      <td className="px-2 py-3">{student.phone}</td>
      <td className="px-2 py-3">{student.address}</td>
      <td className="px-2 py-3">
        <div className="flex justify-end gap-2">
          {currentRole === "admin" && (
            <button
              type="button"
              aria-label={`Edit ${student.name}`}
              title={`Edit ${student.name}`}
              onClick={() => openEditModal(student)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaSky text-slate-600"
            >
              <Icon name="edit" className="h-4 w-4" />
            </button>
          )}
          {currentRole === "admin" && (
            <button
              type="button"
              aria-label={`Delete ${student.name}`}
              title={`Delete ${student.name}`}
              onClick={() => {
                setIsFormDirty(false);
                setModal({ kind: "delete", student });
              }}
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
        <h1 className="text-lg font-semibold">All Students</h1>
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
              aria-label="Filter students"
              title="Filter students"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="filter" className="h-[14px] w-[14px]" />
            </button>
            <button
              type="button"
              aria-label="Sort students"
              title="Sort students by name"
              onClick={() => setSortAscending((ascending) => !ascending)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="sort" className="h-[14px] w-[14px]" />
            </button>
            <button
              type="button"
              aria-label="Add student"
              title="Add student"
              onClick={openAddModal}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="add" className="h-[14px] w-[14px]" />
            </button>
          </div>
        </div>
      </div>

      {addNotice && (
        <p
          role="status"
          className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          {addNotice}
        </p>
      )}
      {loading && <p role="status">Loading students...</p>}
      {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

      <div className="overflow-x-auto">
        <div className="min-w-[950px]">
          <Table<Student>
            columns={columns}
            data={currentPageStudents}
            renderRow={renderRow}
          />
        </div>
      </div>
      <Pagination
        currentPage={currentPage}
        totalItems={filteredStudents.length}
        pageSize={pageSize}
        onPageSizeChange={changePageSize}
        onPageChange={setCurrentPage}
      />
      {modal?.kind === "form" && (
        <FormModal
          title={modal.mode === "edit" ? "Edit student" : "Add student"}
          onClose={closeModal}
          isDirty={isFormDirty}
        >
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          {modal.mode === "edit" ? (
            <StudentForm
              key={`edit-${modal.student.id}`}
              mode="edit"
              defaultValues={modal.student}
              teachers={teachers}
              onDirtyChange={setIsFormDirty}
              onSubmit={(values) =>
                saveStudent(values, modal.student)
              }
            />
          ) : (
            <StudentForm
              key="create-student"
              mode="create"
              teachers={teachers}
              onDirtyChange={setIsFormDirty}
              onSubmit={(values) => saveStudent(values)}
            />
          )}
        </FormModal>
      )}
      {modal?.kind === "delete" && (
        <FormModal
          title="Delete student?"
          description={`This will delete ${modal.student.name} from the database.`}
          role="alertdialog"
          onClose={closeModal}
        >
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleDeleteStudent(modal.student)}
              disabled={deleting}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Delete student
            </button>
          </div>
        </FormModal>
      )}
    </div>
  );
};

export default StudentListPage;
