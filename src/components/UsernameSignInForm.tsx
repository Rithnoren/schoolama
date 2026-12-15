"use client";

import { useClerk } from "@clerk/nextjs";
import { useSignIn } from "@clerk/nextjs/legacy";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";

function clerkErrorMessage(error: unknown) {
  if (!error || typeof error !== "object") return "Sign in failed.";
  const candidate = error as {
    errors?: Array<{ longMessage?: string; message?: string }>;
    message?: string;
  };
  return candidate.errors?.[0]?.longMessage ??
    candidate.errors?.[0]?.message ??
    candidate.message ??
    "Sign in failed.";
}

export function UsernameSignInForm() {
  const { isLoaded, signIn } = useSignIn();
  const { setActive } = useClerk();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isLoaded) return;

    setSubmitting(true);
    setError("");
    try {
      const result = await signIn.create({
        identifier: email.trim().toLowerCase(),
        password,
      });
      if (result.status !== "complete" || !result.createdSessionId) {
        throw new Error("This account requires an additional sign-in step.");
      }
      await setActive({ session: result.createdSessionId });
      router.replace("/");
      router.refresh();
    } catch (caught) {
      setError(clerkErrorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="w-full max-w-sm rounded-2xl bg-white p-7 shadow-lg">
      <h1 className="text-2xl font-semibold text-slate-900">Sign in</h1>
      <p className="mt-1 text-sm text-slate-500">
        Use the email address and password assigned by your administrator.
      </p>

      <form className="mt-6 grid gap-4" onSubmit={submit}>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          Email / login username
          <input
            required
            autoFocus
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          Password
          <input
            required
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
          />
        </label>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!isLoaded || submitting}
          className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </section>
  );
}
