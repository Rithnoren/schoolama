"use client";

import Icon from "@/components/Icon";
import { useMemo, useState } from "react";
import Link from "next/link";
import FormModal from "@/components/FormModal";
import TeacherForm, {
  type TeacherFormValues,
} from "@/components/forms/TeacherForm";
import Table from "@/components/Table";
import TableSearch from "@/components/tablesearch";
import Pagination from "@/components/Pagination";
import { currentUser, teachersData } from "@/lib/data";
import type { Sex } from "@/lib/schemas/personalDetails";

type Teacher = {
  id: number;
  teacherId: string;
  username?: string;
  name: string;
  sex?: Sex;
  dateOfBirth?: string;
  email?: string;
  photo?: string;
  phone: string;
  subjects: string[];
  classes: string[];
  address: string;
};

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
  const [teachers, setTeachers] = useState<Teacher[]>(() => [...teachersData]);
  const [search, setSearch] = useState("");
  const [sortAscending, setSortAscending] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [modal, setModal] = useState<TeacherModalState>(null);
  const [isFormDirty, setIsFormDirty] = useState(false);
  const [addNotice, setAddNotice] = useState("");
  const pageSize = 5;

  const closeModal = () => {
    setModal(null);
    setIsFormDirty(false);
  };

  const openAddModal = () => {
    setAddNotice("");
    setIsFormDirty(false);
    setModal({ kind: "form", mode: "create" });
  };

  const openEditModal = (teacher: Teacher) => {
    setAddNotice("");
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

  const handleAddTeacher = (values: TeacherFormValues) => {
    const newTeacher: Teacher = {
      id: teachers.reduce(
        (largestId, teacher) => Math.max(largestId, teacher.id),
        0,
      ) + 1,
      teacherId: values.teacherId,
      username: values.username,
      name: values.name,
      sex: values.sex || undefined,
      dateOfBirth: values.dateOfBirth || undefined,
      email: values.email,
      photo: values.photo || undefined,
      phone: values.phone,
      subjects: values.subjects,
      classes: values.classes,
      address: values.address,
    };
    const updatedTeachers = [...teachers, newTeacher];
    const sortedTeachers = [...updatedTeachers].sort((a, b) =>
      sortAscending
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name),
    );
    const newTeacherIndex = sortedTeachers.findIndex(
      (teacher) => teacher.id === newTeacher.id,
    );

    setTeachers(updatedTeachers);
    setSearch("");
    setCurrentPage(Math.floor(newTeacherIndex / pageSize) + 1);
    setAddNotice(
      `${newTeacher.name} was added for this session. Login credentials are not saved because authentication is not connected.`,
    );
    closeModal();
  };

  const handleUpdateTeacher = (
    teacher: Teacher,
    values: TeacherFormValues,
  ) => {
    const updatedTeacher: Teacher = {
      ...teacher,
      teacherId: values.teacherId,
      name: values.name,
      sex: values.sex || undefined,
      dateOfBirth: values.dateOfBirth || undefined,
      email: values.email,
      photo: values.photo || undefined,
      phone: values.phone,
      subjects: values.subjects,
      classes: values.classes,
      address: values.address,
    };
    const updatedTeachers = teachers.map((item) =>
      item.id === teacher.id ? updatedTeacher : item,
    );
    const sortedTeachers = [...updatedTeachers].sort((a, b) =>
      sortAscending
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name),
    );
    const updatedTeacherIndex = sortedTeachers.findIndex(
      (item) => item.id === updatedTeacher.id,
    );

    setTeachers(updatedTeachers);
    setSearch("");
    setCurrentPage(Math.floor(updatedTeacherIndex / pageSize) + 1);
    setAddNotice(`${updatedTeacher.name} was updated for this session.`);
    closeModal();
  };

  const handleDeleteTeacher = (teacher: Teacher) => {
    const updatedTeachers = teachers.filter((item) => item.id !== teacher.id);
    const lastPage = Math.max(
      1,
      Math.ceil((filteredTeachers.length - 1) / pageSize),
    );

    setTeachers(updatedTeachers);
    setCurrentPage((page) => Math.min(page, lastPage));
    setAddNotice(`${teacher.name} was deleted for this session.`);
    closeModal();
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
          {currentUser.role === "admin" && (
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
          {currentUser.role === "admin" && (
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
        onPageChange={setCurrentPage}
      />
      {modal?.kind === "form" && (
        <FormModal
          title={modal.mode === "edit" ? "Edit teacher" : "Add teacher"}
          onClose={closeModal}
          isDirty={isFormDirty}
        >
          {modal.mode === "edit" ? (
            <TeacherForm
              key={`edit-${modal.teacher.id}`}
              mode="edit"
              defaultValues={modal.teacher}
              onDirtyChange={setIsFormDirty}
              onSubmit={(values) =>
                handleUpdateTeacher(modal.teacher, values)
              }
            />
          ) : (
            <TeacherForm
              key="create-teacher"
              mode="create"
              onDirtyChange={setIsFormDirty}
              onSubmit={handleAddTeacher}
            />
          )}
        </FormModal>
      )}
      {modal?.kind === "delete" && (
        <FormModal
          title="Delete teacher?"
          description={`This will remove ${modal.teacher.name} from this session.`}
          role="alertdialog"
          onClose={closeModal}
        >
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
