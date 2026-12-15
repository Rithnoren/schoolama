"use client";

import {
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react";

type FormModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  description?: string;
  isDirty?: boolean;
  role?: "alertdialog" | "dialog";
};

export default function FormModal({
  title,
  onClose,
  children,
  description,
  isDirty = false,
  role = "dialog",
}: FormModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousBodyOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      if (previousFocus?.isConnected) {
        previousFocus.focus();
      } else {
        document
          .querySelector<HTMLElement>(
            "main button:not([disabled]), main a[href], main input:not([disabled])",
          )
          ?.focus();
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (
          isDirty &&
          !window.confirm("You have unsaved changes. Discard them?")
        ) {
          return;
        }
        onClose();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const dialog = dialogRef.current;
      if (!dialog) {
        return;
      }

      const focusableElements = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);

      if (focusableElements.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const focusIsOutside = !dialog.contains(document.activeElement);
      const focusIsOnDialog = document.activeElement === dialog;

      if (
        event.shiftKey &&
        (document.activeElement === firstElement ||
          focusIsOutside ||
          focusIsOnDialog)
      ) {
        event.preventDefault();
        lastElement.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === lastElement ||
          focusIsOutside ||
          focusIsOnDialog)
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isDirty, onClose]);

  const requestClose = () => {
    if (
      isDirty &&
      !window.confirm("You have unsaved changes. Discard them?")
    ) {
      return;
    }
    onClose();
  };

  const handleBackdropMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      requestClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={handleBackdropMouseDown}
    >
      <section
        ref={dialogRef}
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-xl bg-white shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"
      >
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 id={titleId} className="text-lg font-semibold text-slate-900">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={requestClose}
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            Close
          </button>
        </header>
        {description && (
          <p
            id={descriptionId}
            className="px-4 pt-4 text-sm text-slate-600 sm:px-5"
          >
            {description}
          </p>
        )}
        <div className="p-4 sm:p-5">{children}</div>
      </section>
    </div>
  );
}