"use client";

import Icon from "@/components/Icon";
import { useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import FormModal from "@/components/FormModal";
import type { StudentFormValues } from "@/components/forms/StudentForm";
import Table from "@/components/Table";
import TableSearch from "@/components/tablesearch";
import Pagination from "@/components/Pagination";
import { currentUser, studentsData } from "@/lib/data";
import type { Sex } from "@/lib/schemas/personalDetails";

const StudentForm = dynamic(() => import("@/components/forms/StudentForm"), {
  loading: () => (
    <p role="status" className="p-4 text-sm text-slate-500">
      Loading student form...
    </p>
  ),
});

type Student = {
  id: number;
  studentId: string;
  username?: string;
  name: string;
  sex?: Sex;
  dateOfBirth?: string;
  photo?: string;
  email: string;
  grade: string;
  className: string;
  phone: string;
  address: string;
};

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
  const [students, setStudents] = useState<Student[]>(() => [...studentsData]);
  const [search, setSearch] = useState("");
  const [sortAscending, setSortAscending] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [modal, setModal] = useState<StudentModalState>(null);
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

  const openEditModal = (student: Student) => {
    setAddNotice("");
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

  const handleAddStudent = (values: StudentFormValues) => {
    const newStudent: Student = {
      id: students.reduce(
        (largestId, student) => Math.max(largestId, student.id),
        0,
      ) + 1,
      studentId: values.studentId,
      username: values.username,
      name: values.name,
      sex: values.sex || undefined,
      dateOfBirth: values.dateOfBirth || undefined,
      photo: values.photo || undefined,
      email: values.email,
      grade: values.grade,
      className: values.className,
      phone: values.phone,
      address: values.address,
    };
    const updatedStudents = [...students, newStudent];
    const sortedStudents = [...updatedStudents].sort((a, b) =>
      sortAscending
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name),
    );
    const newStudentIndex = sortedStudents.findIndex(
      (student) => student.id === newStudent.id,
    );

    setStudents(updatedStudents);
    setSearch("");
    setCurrentPage(Math.floor(newStudentIndex / pageSize) + 1);
    setAddNotice(
      `${newStudent.name} was added for this session. Login credentials are not saved because authentication is not connected.`,
    );
    closeModal();
  };

  const handleUpdateStudent = (
    student: Student,
    values: StudentFormValues,
  ) => {
    const updatedStudent: Student = {
      ...student,
      studentId: values.studentId,
      name: values.name,
      sex: values.sex || undefined,
      dateOfBirth: values.dateOfBirth || undefined,
      photo: values.photo || undefined,
      email: values.email,
      grade: values.grade,
      className: values.className,
      phone: values.phone,
      address: values.address,
    };
    const updatedStudents = students.map((item) =>
      item.id === student.id ? updatedStudent : item,
    );
    const sortedStudents = [...updatedStudents].sort((a, b) =>
      sortAscending
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name),
    );
    const updatedStudentIndex = sortedStudents.findIndex(
      (item) => item.id === updatedStudent.id,
    );

    setStudents(updatedStudents);
    setSearch("");
    setCurrentPage(Math.floor(updatedStudentIndex / pageSize) + 1);
    setAddNotice(`${updatedStudent.name} was updated for this session.`);
    closeModal();
  };

  const handleDeleteStudent = (student: Student) => {
    const updatedStudents = students.filter((item) => item.id !== student.id);
    const lastPage = Math.max(
      1,
      Math.ceil((filteredStudents.length - 1) / pageSize),
    );

    setStudents(updatedStudents);
    setCurrentPage((page) => Math.min(page, lastPage));
    setAddNotice(`${student.name} was deleted for this session.`);
    closeModal();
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
          {currentUser.role === "admin" && (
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
          {currentUser.role === "admin" && (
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
        onPageChange={setCurrentPage}
      />
      {modal?.kind === "form" && (
        <FormModal
          title={modal.mode === "edit" ? "Edit student" : "Add student"}
          onClose={closeModal}
          isDirty={isFormDirty}
        >
          {modal.mode === "edit" ? (
            <StudentForm
              key={`edit-${modal.student.id}`}
              mode="edit"
              defaultValues={modal.student}
              onDirtyChange={setIsFormDirty}
              onSubmit={(values) =>
                handleUpdateStudent(modal.student, values)
              }
            />
          ) : (
            <StudentForm
              key="create-student"
              mode="create"
              onDirtyChange={setIsFormDirty}
              onSubmit={handleAddStudent}
            />
          )}
        </FormModal>
      )}
      {modal?.kind === "delete" && (
        <FormModal
          title="Delete student?"
          description={`This will remove ${modal.student.name} from this session.`}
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
              onClick={() => handleDeleteStudent(modal.student)}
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
