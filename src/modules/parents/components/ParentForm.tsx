"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import InputField from "@/components/InputField";
import { parentEditFormSchema, type ParentFormInput, type ParentFormValues } from "../schemas";
import type { Parent } from "../types";

export default function ParentForm({
  students,
  onSubmit,
  parent,
}: {
  students: { id: string; name: string }[];
  onSubmit: SubmitHandler<ParentFormValues>;
  parent?: Parent;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ParentFormInput, unknown, ParentFormValues>({
    resolver: zodResolver(parentEditFormSchema),
    defaultValues: {
      password: "",
      firstName: parent?.firstName ?? parent?.name.split(/\s+/).slice(0, 1).join(" ") ?? "",
      lastName: parent?.lastName ?? parent?.name.split(/\s+/).slice(1).join(" ") ?? "",
      email: parent?.email ?? "",
      phone: parent?.phone ?? "",
      address: parent?.address ?? "",
      studentIds: parent?.students.map((student) => student.id) ?? [],
      mustChangePassword: true,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]" noValidate>
      <aside className="h-fit rounded-lg border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-4 text-sm font-semibold text-slate-800">Account login</h3>
        <div className="grid gap-4">
          <InputField label="Email / login username" registration={register("email")} error={errors.email?.message} type="email" autoComplete="email" />
          <InputField label={parent ? "New password (optional)" : "Initial password"} registration={register("password")} error={errors.password?.message} type="password" autoComplete="new-password" />
          <label className="flex items-start gap-2 text-sm font-medium text-slate-700">
            <input type="checkbox" {...register("mustChangePassword")} className="mt-0.5 h-4 w-4" />
            <span>Require password change on next login</span>
          </label>
        </div>
      </aside>
      <div className="grid min-w-0 gap-4">
      <section className="grid gap-4 rounded-lg border border-slate-200 p-4 sm:grid-cols-2">
      <h3 className="sm:col-span-2 text-sm font-semibold text-slate-800">Personal information</h3>
      <InputField label="First name" registration={register("firstName")} error={errors.firstName?.message} autoComplete="given-name" />
      <InputField label="Surname" registration={register("lastName")} error={errors.lastName?.message} autoComplete="family-name" />
      <InputField label="Phone" registration={register("phone")} error={errors.phone?.message} type="tel" autoComplete="tel" />
      <label className="grid gap-1.5 text-sm font-medium text-slate-700">
        Students
        <select
          multiple
          {...register("studentIds")}
          className="min-h-28 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
          aria-invalid={Boolean(errors.studentIds)}
        >
          {students.map((student) => (
            <option key={student.id} value={student.id}>{student.name}</option>
          ))}
        </select>
        <span className="text-xs font-normal text-slate-500">Optional. Hold Ctrl to select multiple students.</span>
      </label>
      </section>
      <section className="grid gap-4 rounded-lg border border-slate-200 p-4">
      <h3 className="text-sm font-semibold text-slate-800">Address</h3>
      <div>
        <InputField label="Address" registration={register("address")} error={errors.address?.message} autoComplete="street-address" multiline />
      </div>
      </section>
      <div className="sm:col-span-2">
        <button
          disabled={isSubmitting}
          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : parent ? "Save parent" : "Add parent"}
        </button>
      </div>
      </div>
    </form>
  );
}
