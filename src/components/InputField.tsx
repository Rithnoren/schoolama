"use client";

import { useId, type InputHTMLAttributes } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

type InputFieldProps = {
  label: string;
  registration: UseFormRegisterReturn;
  error?: string;
  helperText?: string;
  type?: InputHTMLAttributes<HTMLInputElement>["type"];
  placeholder?: string;
  autoComplete?: string;
  multiline?: boolean;
};

const fieldClassName =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100";

export default function InputField({
  label,
  registration,
  error,
  helperText,
  type = "text",
  placeholder,
  autoComplete,
  multiline = false,
}: InputFieldProps) {
  const fieldId = useId();
  const describedBy = [
    helperText ? `${fieldId}-help` : null,
    error ? `${fieldId}-error` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="grid gap-1.5 text-sm font-medium text-slate-700">
      <label htmlFor={fieldId}>{label}</label>
      {multiline ? (
        <textarea
          id={fieldId}
          {...registration}
          className={`${fieldClassName} min-h-24 resize-y`}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
        />
      ) : (
        <input
          id={fieldId}
          {...registration}
          type={type}
          className={fieldClassName}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
        />
      )}
      {helperText && (
        <span id={`${fieldId}-help`} className="text-xs font-normal text-slate-500">
          {helperText}
        </span>
      )}
      {error && (
        <span id={`${fieldId}-error`} className="text-xs font-normal text-red-600">
          {error}
        </span>
      )}
    </div>
  );
}
