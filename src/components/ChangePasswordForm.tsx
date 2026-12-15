"use client";

import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function ChangePasswordForm() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isLoaded || !user) return;
    setSubmitting(true);
    setError("");
    try {
      await user.updatePassword({ currentPassword, newPassword, signOutOfOtherSessions: true });
      const response = await fetch("/api/account/password-changed", { method: "POST" });
      if (!response.ok) throw new Error("Password changed, but the account could not be unlocked.");
      router.replace("/");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not change password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid w-full max-w-sm gap-4 rounded-2xl bg-white p-7 shadow-lg">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Set a new password</h1>
        <p className="mt-1 text-sm text-slate-500">Replace the temporary password before continuing.</p>
      </div>
      <label className="grid gap-1.5 text-sm font-medium text-slate-700">
        Temporary password
        <input required type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} className="rounded-lg border border-slate-200 px-3 py-2" />
      </label>
      <label className="grid gap-1.5 text-sm font-medium text-slate-700">
        New password
        <input required minLength={8} maxLength={128} type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className="rounded-lg border border-slate-200 px-3 py-2" />
      </label>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <button disabled={submitting} className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60">
        {submitting ? "Changing..." : "Change password"}
      </button>
    </form>
  );
}
