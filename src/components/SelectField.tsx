"use client";

import { useId } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

type SelectOption = {
  label: string;
  value: string;
};

type SelectFieldProps = {
  label: string;
  registration: UseFormRegisterReturn;
  options: readonly SelectOption[];
  placeholder: string;
  error?: string;
};

const fieldClassName =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100";

export default function SelectField({
  label,
  registration,
  options,
  placeholder,
  error,
}: SelectFieldProps) {
  const fieldId = useId();
  const errorId = error ? `${fieldId}-error` : undefined;

  return (
    <div className="grid gap-1.5 text-sm font-medium text-slate-700">
      <label htmlFor={fieldId}>{label}</label>
      <select
        id={fieldId}
        {...registration}
        className={fieldClassName}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <span id={errorId} className="text-xs font-normal text-red-600">
          {error}
        </span>
      )}
    </div>
  );
}
