"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppRole } from "@/components/AppRoleProvider";
import FormModal from "@/components/FormModal";
import Icon from "@/components/Icon";
import Pagination, { usePagination } from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/tablesearch";
import { apiRequest } from "@/lib/client/apiRequest";
import ParentForm from "@/modules/parents/components/ParentForm";
import type { ParentFormValues } from "@/modules/parents/schemas";
import type { Parent } from "@/modules/parents/types";

const columns = [
  { header: "Info", accessor: "info" },
  { header: "Login", accessor: "login" },
  { header: "Students", accessor: "students" },
  { header: "Phone", accessor: "phone" },
  { header: "Address", accessor: "address" },
  { header: "Actions", accessor: "actions", className: "text-right" },
];

export default function ParentListPage() {
  const currentRole = useAppRole();
  const [parents, setParents] = useState<Parent[]>([]);
  const [students, setStudents] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingParent, setEditingParent] = useState<Parent | null>(null);
  const { currentPage, setCurrentPage, pageSize, changePageSize } = usePagination();

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      apiRequest<Parent[]>("/api/parents", { signal: controller.signal }),
      apiRequest<{ id: string; name: string }[]>("/api/students", { signal: controller.signal }),
    ]).then(([loadedParents, loadedStudents]) => {
      setParents(loadedParents);
      setStudents(loadedStudents);
    }).catch((caught) => {
      if (!controller.signal.aborted) setError(caught instanceof Error ? caught.message : "Unable to load parents.");
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, []);

  const filteredParents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return parents.filter((parent) =>
      [parent.name, parent.username ?? "", parent.email, parent.phone, parent.address,
        parent.students.map((student) => student.name).join(" ")]
        .join(" ")
        .toLowerCase()
        .includes(query),
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [parents, search]);

  async function addParent(values: ParentFormValues) {
    setError("");
    try {
      const saved = await apiRequest<Parent>("/api/parents", {
        method: "POST",
        body: JSON.stringify(values),
      });
      setParents((current) => [...current, saved]);
      setNotice(`${saved.name} was added with login username "${saved.username}".`);
      setShowForm(false);
      setEditingParent(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to add parent.");
    }
  }

  async function saveParent(values: ParentFormValues) {
    if (!editingParent) return addParent(values);
    setError("");
    try {
      const saved = await apiRequest<Parent>(`/api/parents/${editingParent.id}`, {
        method: "PUT",
        body: JSON.stringify(values),
      });
      setParents((current) => current.map((parent) => parent.id === saved.id ? saved : parent));
      setNotice(`${saved.name} was updated.`);
      setEditingParent(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to update parent.");
    }
  }

  const renderRow = (parent: Parent) => (
    <tr key={parent.id} className="border-b border-slate-100 text-sm odd:bg-lamaPurpleLight even:bg-slate-50">
      <td className="px-2 py-3">
        <p className="font-semibold text-slate-800">{parent.name}</p>
        <p className="text-xs text-slate-500">{parent.email}</p>
      </td>
      <td className="px-2 py-3">{parent.username || "Not linked"}</td>
      <td className="px-2 py-3">{parent.students.map((student) => student.name).join(", ") || "None"}</td>
      <td className="px-2 py-3">{parent.phone}</td>
      <td className="px-2 py-3">{parent.address}</td>
      <td className="px-2 py-3 text-right">
        {currentRole === "admin" && (
          <button
            type="button"
            aria-label={`Edit ${parent.name}`}
            onClick={() => {
              setError("");
              setEditingParent(parent);
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-lamaSky text-slate-600"
          >
            <Icon name="edit" className="h-4 w-4" />
          </button>
        )}
      </td>
    </tr>
  );

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-lg font-semibold">All Parents</h1>
        <div className="flex items-center gap-3">
          <TableSearch value={search} onChange={setSearch} />
          {currentRole === "admin" && (
            <button
              type="button"
              aria-label="Add parent"
              title="Add parent and login"
              onClick={() => setShowForm(true)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-lamaYellow text-slate-700"
            >
              <Icon name="add" className="h-[14px] w-[14px]" />
            </button>
          )}
        </div>
      </div>
      {notice && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">{notice}</p>}
      {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {loading && <p role="status" className="text-sm text-slate-500">Loading parents...</p>}
      <div className="overflow-x-auto">
        <div className="min-w-[800px]">
          <Table<Parent>
            columns={columns}
            data={filteredParents.slice((currentPage - 1) * pageSize, currentPage * pageSize)}
            renderRow={renderRow}
          />
        </div>
      </div>
      <Pagination currentPage={currentPage} totalItems={filteredParents.length} pageSize={pageSize} onPageSizeChange={changePageSize} onPageChange={setCurrentPage} />
      {(showForm || editingParent) && (
        <FormModal
          title={editingParent ? "Edit parent and login" : "Add parent and login"}
          onClose={() => {
            setShowForm(false);
            setEditingParent(null);
          }}
        >
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <ParentForm
            students={students}
            parent={editingParent ?? undefined}
            onSubmit={saveParent}
          />
        </FormModal>
      )}
    </div>
  );
}
