import Link from "next/link";
import { notFound } from "next/navigation";
import Announcement from "@/components/Announcement";
import BigCalendar from "@/components/BigCalendar";
import Performance from "@/components/Performance";
import { calendarEvents, teachersData } from "@/lib/data";

type SingleTeacherPageProps = {
  params: Promise<{ id: string }>;
};

const shortcuts = [
  {
    label: "Teacher's Classes",
    href: "/list/classes",
    color: "bg-sky-50 text-sky-800",
  },
  {
    label: "Teacher's Students",
    href: "/list/students",
    color: "bg-violet-50 text-violet-800",
  },
  {
    label: "Teacher's Lessons",
    href: "/list/lessons",
    color: "bg-yellow-50 text-yellow-800",
  },
  {
    label: "Teacher's Exams",
    href: "/list/exams",
    color: "bg-pink-50 text-pink-800",
  },
  {
    label: "Teacher's Assignments",
    href: "/list/assignments",
    color: "bg-cyan-50 text-cyan-800",
  },
];

export default async function SingleTeacherPage({
  params,
}: SingleTeacherPageProps) {
  const { id } = await params;
  const teacher = teachersData.find((item) => item.id === Number(id));

  if (!teacher) {
    notFound();
  }

  const teacherEvents = calendarEvents.filter((event) =>
    teacher.subjects.includes(event.title),
  );
  const initials = teacher.name
    .split(" ")
    .map((part) => part[0])
    .join("");

  const stats = [
    { label: "Attendance", value: "90%", icon: "🗓️" },
    { label: "Branches", value: "2", icon: "📚" },
    { label: "Lessons", value: String(teacherEvents.length), icon: "🧑‍🏫" },
    { label: "Classes", value: String(teacher.classes.length), icon: "🏫" },
  ];

  return (
    <div className="grid gap-3 p-3 xl:grid-cols-[2fr_1fr]">
      <main className="flex min-w-0 flex-col gap-3">
        <div className="grid gap-3 md:grid-cols-2">
          <section
            aria-label={`${teacher.name} profile`}
            className="flex min-w-0 flex-col justify-start gap-4 rounded-xl bg-lamaSky p-4 sm:flex-row sm:items-center"
          >
            <div
              role="img"
              aria-label={`${teacher.name} profile photo`}
              className={`flex h-24 w-24 shrink-0 items-center justify-center self-center rounded-full bg-cover bg-center text-xl font-semibold text-slate-600 sm:self-auto ${
                teacher.photo ? "" : "bg-white/70"
              }`}
              style={
                teacher.photo
                  ? { backgroundImage: `url("${teacher.photo}")` }
                  : undefined
              }
            >
              {!teacher.photo && initials}
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-semibold text-slate-900">
                {teacher.name}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Teaching {teacher.subjects.join(", ")} across{" "}
                {teacher.classes.length} classes.
              </p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-700">
                {teacher.email && (
                  <a
                    href={`mailto:${teacher.email}`}
                    className="inline-flex items-center gap-1.5 hover:underline"
                  >
                    <span aria-hidden="true">✉</span>
                    {teacher.email}
                  </a>
                )}
                <a
                  href={`tel:${teacher.phone.replace(/[^\d+]/g, "")}`}
                  className="inline-flex items-center gap-1.5 hover:underline"
                >
                  <span aria-hidden="true">☎</span>
                  {teacher.phone}
                </a>
              </div>
            </div>
          </section>

          <section
            aria-label={`${teacher.name} overview`}
            className="grid grid-cols-2 gap-3"
          >
            {stats.map((stat) => (
              <article
                key={stat.label}
                className="flex min-h-20 items-center gap-3 rounded-xl bg-white p-3 shadow-sm"
              >
                <span aria-hidden="true" className="text-xl">
                  {stat.icon}
                </span>
                <div>
                  <p className="text-lg font-semibold leading-tight text-slate-900">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{stat.label}</p>
                </div>
              </article>
            ))}
          </section>
        </div>

        <section className="min-w-0 rounded-xl bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Teacher&apos;s Schedule</h2>
            <Link
              href="/list/lessons"
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              View lessons
            </Link>
          </div>
          <div className="mt-3 h-[520px]">
            <BigCalendar events={teacherEvents} variant="profile" />
          </div>
        </section>
      </main>

      <aside className="flex min-w-0 flex-col gap-3">
        <section className="rounded-xl bg-white p-4 shadow-sm">
          <h2 className="text-lg font-semibold">Shortcuts</h2>
          <nav
            aria-label="Teacher shortcuts"
            className="mt-3 flex flex-wrap gap-2"
          >
            {shortcuts.map((shortcut) => (
              <Link
                key={shortcut.label}
                href={shortcut.href}
                className={`rounded-md px-3 py-2 text-xs font-medium transition hover:opacity-80 ${shortcut.color}`}
              >
                {shortcut.label}
              </Link>
            ))}
          </nav>
        </section>

        <Performance />
        <Announcement variant="card" />
      </aside>
    </div>
  );
}
