"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";

const roles = ["admin", "teacher", "student", "parent"] as const;
type Role = (typeof roles)[number];
type User = {
  id: string;
  username: string | null;
  email: string | null;
  role: Role;
  linked: boolean;
};

async function responseBody(response: Response) {
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "Request failed.");
  return body;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUserId, setCurrentUserId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("student");
  const [mustChangePassword, setMustChangePassword] = useState(true);
  const [resetMustChangePassword, setResetMustChangePassword] = useState(true);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resetNotice, setResetNotice] = useState<{ email: string; password: string } | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const body = await responseBody(await fetch("/api/users", { cache: "no-store" }));
      setUsers(body.users);
      setCurrentUserId(body.currentUserId);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadUsers(), 0);
    return () => window.clearTimeout(timer);
  }, [loadUsers]);

  async function submitUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      const user = await responseBody(await fetch("/api/users", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password, role, mustChangePassword }),
      }));
      setUsers((current) => [user, ...current]);
      setEmail("");
      setPassword("");
      setRole("student");
      setMustChangePassword(true);
      setSuccess(`Created user "${user.email}".`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create user.");
    } finally {
      setSubmitting(false);
    }

  }

  async function resetPassword(user: User) {
    setUpdatingId(user.id);
    setError("");
    setSuccess("");
    setResetNotice(null);
    try {
      const reset = await responseBody(await fetch(`/api/users/${user.id}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ mustChangePassword: resetMustChangePassword }),
      }));
      setResetNotice(reset);
      setSuccess(`Temporary password created for ${reset.email}. The user must change it at next sign-in.`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not reset password.");
    } finally {
      setUpdatingId("");
    }
  }

  async function updateRole(id: string, nextRole: Role) {
    setUpdatingId(id);
    setError("");
    setSuccess("");
    try {
      const updated = await responseBody(await fetch(`/api/users/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      }));
      setUsers((current) => current.map((user) => user.id === id ? updated : user));
      setSuccess("User role updated.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update role.");
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <div className="grid gap-6 p-4 xl:grid-cols-[360px_1fr]">
      <section className="h-fit rounded-xl bg-white p-5 shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900">Create user</h1>
        <p className="mt-1 text-sm text-slate-500">
          The account uses its email address as the login username.
        </p>
        <form onSubmit={submitUser} className="mt-5 grid gap-4">
          <label className="grid gap-1.5 text-sm font-medium text-slate-700">
            Email / login username
            <input
              required
              type="email"
              maxLength={254}
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input type="checkbox" checked={mustChangePassword} onChange={(event) => setMustChangePassword(event.target.checked)} className="h-4 w-4" />
            Require password change on next login
          </label>
          <label className="grid gap-1.5 text-sm font-medium text-slate-700">
            Password
            <input
              required
              minLength={8}
              maxLength={128}
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium text-slate-700">
            Role
            <select
              value={role}
              onChange={(event) => setRole(event.target.value as Role)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            >
              {roles.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <button
            disabled={submitting}
            className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Creating..." : "Create user"}
          </button>
        </form>
      </section>

      <section className="min-w-0 rounded-xl bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Users</h2>
            <p className="text-sm text-slate-500">Assign each account an application role.</p>
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={resetMustChangePassword} onChange={(event) => setResetMustChangePassword(event.target.checked)} className="h-4 w-4" />
            Require password change after a reset
          </label>
          <button
            onClick={() => void loadUsers()}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            Refresh
          </button>
        </div>

        {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {success && <p role="status" className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">{success}</p>}
        {resetNotice && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-medium">Temporary password</p>
            <code className="my-2 block select-all break-all rounded bg-white px-3 py-2">{resetNotice.password}</code>
            <a
              href={`mailto:${encodeURIComponent(resetNotice.email)}?subject=${encodeURIComponent("Your temporary login password")}&body=${encodeURIComponent(`Your temporary password is: ${resetNotice.password}\n\nSign in and change it before continuing.`)}`}
              className="font-medium text-violet-700 underline"
            >
              Open email draft
            </a>
          </div>
        )}

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="px-3 py-2 font-medium">User</th>
                <th className="px-3 py-2 font-medium">Account</th>
                <th className="px-3 py-2 font-medium">Role</th>
                <th className="px-3 py-2 font-medium">Password</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="px-3 py-8 text-center text-slate-500">Loading users...</td></tr>
              ) : users.map((user) => (
                <tr key={user.id} className="border-b border-slate-100">
                  <td className="px-3 py-3 font-medium text-slate-900">{user.email || user.username || "No login email"}</td>
                  <td className="px-3 py-3">
                    <p className="text-slate-600">{user.email ? "Email and password" : "Legacy username account"}</p>
                    <p className={`text-xs ${user.linked ? "text-green-600" : "text-amber-600"}`}>
                      {user.linked ? "Linked to Clerk" : "Seed data / not linked"}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <select
                      value={user.role}
                      disabled={updatingId === user.id || (user.id === currentUserId && user.role === "admin")}
                      onChange={(event) => void updateRole(user.id, event.target.value as Role)}
                      aria-label={`Role for ${user.username || user.email || user.id}`}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 capitalize disabled:bg-slate-50"
                    >
                      {roles.map((item) => <option key={item}>{item}</option>)}
                    </select>
                  </td>
                  <td className="px-3 py-3">
                    <button
                      type="button"
                      disabled={!user.linked || !user.email || updatingId === user.id || user.id === currentUserId}
                      onClick={() => void resetPassword(user)}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {updatingId === user.id ? "Resetting..." : "Reset & email"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
