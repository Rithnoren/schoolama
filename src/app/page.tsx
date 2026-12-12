export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-slate-100">
      <section className="max-w-xl text-center">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-cyan-400">
          Dashboard UI
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Your Next.js app is ready.
        </h1>
        <p className="mt-5 text-lg leading-8 text-slate-300">
          Start building your dashboard in{" "}
          <code className="rounded bg-slate-800 px-2 py-1 text-cyan-300">
            src/app/page.tsx
          </code>
          .
        </p>
      </section>
    </main>
  );
}
