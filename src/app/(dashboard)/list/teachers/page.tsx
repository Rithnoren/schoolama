"use client";

import Icon from "@/components/Icon";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import FormModal from "@/components/FormModal";
import TeacherForm from "@/modules/teachers/components/TeacherForm";
import type { TeacherFormValues } from "@/modules/teachers/schemas";
import type { Teacher } from "@/modules/teachers/types";
import Table from "@/components/Table";
import TableSearch from "@/components/tablesearch";
import Pagination, { usePagination } from "@/components/Pagination";
import { useAppRole } from "@/components/AppRoleProvider";
import { apiRequest } from "@/lib/client/apiRequest";

const columns = [
  { header: "Info", accessor: "info" },
  { header: "Teacher ID", accessor: "teacherId" },
  { header: "Subjects", accessor: "subjects" },
  { header: "Classes", accessor: "classes" },
  { header: "Phone", accessor: "phone" },
  { header: "Address", accessor: "address" },
  { header: "Actions", accessor: "actions", className: "text-right" },
];

type TeacherModalState =
  | { kind: "form"; mode: "create" }
  | { kind: "form"; mode: "edit"; teacher: Teacher }
  | { kind: "delete"; teacher: Teacher }
  | null;

const TeacherListPage = () => {
  const currentRole = useAppRole();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [sortAscending, setSortAscending] = useState(true);
  const { currentPage, setCurrentPage, pageSize, changePageSize } = usePagination();
  const [modal, setModal] = useState<TeacherModalState>(null);
  const [isFormDirty, setIsFormDirty] = useState(false);
  const [addNotice, setAddNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    apiRequest<Teacher[]>("/api/teachers", { signal: controller.signal })
      .then(setTeachers)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setError(error instanceof Error ? error.message : "Unable to load teachers.");
      })
      .finally(() => {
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

  const openEditModal = (teacher: Teacher) => {
    setAddNotice("");
    setError("");
    setIsFormDirty(false);
    setModal({ kind: "form", mode: "edit", teacher });
  };

  const filteredTeachers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return teachers
      .filter((teacher) => {
        const searchableText = [
          teacher.name,
          teacher.email ?? "",
          teacher.teacherId,
          teacher.subjects.join(" "),
          teacher.classes.join(" "),
          teacher.phone,
          teacher.address,
        ]
          .join(" ")
          .toLowerCase();
        return searchableText.includes(query);
      })
      .sort((a, b) =>
        sortAscending
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name),
      );
  }, [teachers, search, sortAscending]);

  const saveTeacher = async (values: TeacherFormValues, teacher?: Teacher) => {
    try {
      setError("");
      const saved = await apiRequest<Teacher>(
        teacher ? `/api/teachers/${teacher.id}` : "/api/teachers",
        { method: teacher ? "PUT" : "POST", body: JSON.stringify(values) },
      );
      const updated = teacher
        ? teachers.map((item) => item.id === teacher.id ? saved : item)
        : [...teachers, saved];
      const sorted = [...updated].sort((a, b) =>
        sortAscending ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name),
      );
      setTeachers(updated);
      setSearch("");
      setCurrentPage(Math.floor(sorted.findIndex((item) => item.id === saved.id) / pageSize) + 1);
      setAddNotice(`${saved.name} was ${teacher ? "updated" : "added"}.`);
      closeModal();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to save teacher.");
    }
  };

  const handleDeleteTeacher = async (teacher: Teacher) => {
    setDeleting(true);
    setError("");
    try {
      await apiRequest<void>(`/api/teachers/${teacher.id}`, { method: "DELETE" });
      setTeachers((items) => items.filter((item) => item.id !== teacher.id));
      setCurrentPage((page) => Math.min(page, Math.max(1, Math.ceil((filteredTeachers.length - 1) / pageSize))));
      setAddNotice(`${teacher.name} was deleted.`);
      closeModal();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to delete teacher.");
    } finally {
      setDeleting(false);
    }
  };

  const currentPageTeachers = filteredTeachers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const renderRow = (item: Teacher) => (
    <tr
      key={item.id}
      className="border-b border-slate-100 text-sm odd:bg-lamaPurpleLight even:bg-slate-50 hover:bg-slate-100"
    >
      <td className="px-2 py-3">
        <div className="flex items-center gap-3">
          <span
            role="img"
            aria-label={`${item.name} profile`}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cover bg-center text-xs font-semibold text-slate-600 ${
              item.photo ? "" : "bg-lamaSkyLight"
            }`}
            style={
              item.photo
                ? { backgroundImage: `url("${item.photo}")` }
                : undefined
            }
          >
            {!item.photo &&
              item.name
                .split(" ")
                .map((part) => part[0])
                .join("")}
          </span>
          <div className="min-w-0">
            <Link
              href={`/list/teachers/${item.id}`}
              className="block truncate font-semibold text-slate-800 hover:text-violet-700 hover:underline focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"
            >
              {item.name}
            </Link>
            <p className="truncate text-xs text-slate-500">{item.email}</p>
          </div>
        </div>
      </td>
      <td className="px-2 py-3">{item.teacherId}</td>
      <td className="px-2 py-3">{item.subjects.join(", ")}</td>
      <td className="px-2 py-3">{item.classes.join(", ")}</td>
      <td className="px-2 py-3">{item.phone}</td>
      <td className="px-2 py-3">{item.address}</td>
      <td className="px-2 py-3">
        <div className="flex justify-end gap-2">
          {currentRole === "admin" && (
            <button
              type="button"
              aria-label={`Edit ${item.name}`}
              title={`Edit ${item.name}`}
              onClick={() => openEditModal(item)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaSky text-slate-600"
            >
              <Icon name="edit" className="h-4 w-4" />
            </button>
          )}
          {currentRole === "admin" && (
            <button
              type="button"
              aria-label={`Delete ${item.name}`}
              title={`Delete ${item.name}`}
              onClick={() => {
                setIsFormDirty(false);
                setModal({ kind: "delete", teacher: item });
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
        <h1 className="text-lg font-semibold">All Teachers</h1>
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
              aria-label="Filter teachers"
              title="Filter teachers"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="filter" className="h-[14px] w-[14px]" />
            </button>
            <button
              type="button"
              aria-label="Sort teachers"
              title="Sort teachers by name"
              onClick={() => setSortAscending((ascending) => !ascending)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="sort" className="h-[14px] w-[14px]" />
            </button>
            <button
              type="button"
              aria-label="Add teacher"
              title="Add teacher"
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
      {loading && <p role="status">Loading teachers...</p>}
      {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

      <div className="overflow-x-auto">
        <div className="min-w-[1050px]">
          <Table<Teacher>
            columns={columns}
            data={currentPageTeachers}
            renderRow={renderRow}
          />
        </div>
      </div>
      <Pagination
        currentPage={currentPage}
        totalItems={filteredTeachers.length}
        pageSize={pageSize}
        onPageSizeChange={changePageSize}
        onPageChange={setCurrentPage}
      />
      {modal?.kind === "form" && (
        <FormModal
          title={modal.mode === "edit" ? "Edit teacher" : "Add teacher"}
          onClose={closeModal}
          isDirty={isFormDirty}
        >
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          {modal.mode === "edit" ? (
            <TeacherForm
              key={`edit-${modal.teacher.id}`}
              mode="edit"
              defaultValues={modal.teacher}
              onDirtyChange={setIsFormDirty}
              onSubmit={(values) =>
                saveTeacher(values, modal.teacher)
              }
            />
          ) : (
            <TeacherForm
              key="create-teacher"
              mode="create"
              onDirtyChange={setIsFormDirty}
              onSubmit={(values) => saveTeacher(values)}
            />
          )}
        </FormModal>
      )}
      {modal?.kind === "delete" && (
        <FormModal
          title="Delete teacher?"
          description={`This will delete ${modal.teacher.name} from the database.`}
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
              onClick={() => handleDeleteTeacher(modal.teacher)}
              disabled={deleting}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Delete teacher
            </button>
          </div>
        </FormModal>
      )}
    </div>
  );
};

export default TeacherListPage;
