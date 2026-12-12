import Link from "next/link";
import moment from "moment";
import { notFound } from "next/navigation";
import Announcement from "@/components/Announcement";
import BigCalendar from "@/components/BigCalendar";
import Performance from "@/components/Performance";
import {
  calendarEvents,
  lessonsData,
  resultsData,
  studentsData,
  type CalendarEvent,
} from "@/lib/data";

type SingleStudentPageProps = {
  params: Promise<{ id: string }>;
};

const shortcuts = [
  {
    label: "Student's Classes",
    href: "/list/classes",
    color: "bg-sky-50 text-sky-800",
  },
  {
    label: "Student's Teachers",
    href: "/list/teachers",
    color: "bg-violet-50 text-violet-800",
  },
  {
    label: "Student's Lessons",
    href: "/list/lessons",
    color: "bg-yellow-50 text-yellow-800",
  },
  {
    label: "Student's Exams",
    href: "/list/exams",
    color: "bg-pink-50 text-pink-800",
  },
  {
    label: "Student's Assignments",
    href: "/list/assignments",
    color: "bg-cyan-50 text-cyan-800",
  },
];

const parseLessonDateTime = (date: string, time: string) => {
  const parsed = moment(`${date} ${time}`, "MMM D, YYYY HH:mm", true);
  if (!parsed.isValid()) {
    throw new Error(`Invalid lesson schedule date/time: ${date} ${time}`);
  }
  return parsed.toDate();
};

export default async function SingleStudentPage({
  params,
}: SingleStudentPageProps) {
  const { id } = await params;
  const student = studentsData.find((item) => item.id === Number(id));

  if (!student) {
    notFound();
  }

  const studentResult = resultsData.find(
    (result) => result.studentId === student.studentId,
  );
  const studentEvents: CalendarEvent[] = lessonsData
    .filter((lesson) => lesson.className === student.className)
    .map((lesson) => {
      const [startTime, endTime] = lesson.time.split(" - ");
      const matchingEvent = calendarEvents.find(
        (event) => event.title === lesson.subject,
      );

      return {
        title: lesson.subject,
        start: parseLessonDateTime(lesson.date, startTime),
        end: parseLessonDateTime(lesson.date, endTime),
        color: matchingEvent?.color ?? "#EDF9FD",
      };
    })
    .sort((a, b) => a.start.getTime() - b.start.getTime());

  const initials = student.name
    .split(" ")
    .map((part) => part[0])
    .join("");
  const stats = [
    {
      label: "Latest Score",
      value: studentResult ? `${studentResult.score}%` : "—",
      icon: "📈",
    },
    { label: "Lessons", value: String(studentEvents.length), icon: "📚" },
    { label: "Grade", value: student.grade, icon: "🎓" },
    { label: "Class", value: student.className, icon: "🏫" },
  ];

  return (
    <div className="grid gap-3 p-3 xl:grid-cols-[2fr_1fr]">
      <main className="flex min-w-0 flex-col gap-3">
        <div className="grid gap-3 md:grid-cols-2">
          <section
            aria-label={`${student.name} profile`}
            className="flex min-w-0 flex-col justify-start gap-4 rounded-xl bg-lamaSky p-4 sm:flex-row sm:items-center"
          >
            <div
              role="img"
              aria-label={`${student.name} profile`}
              className="flex h-24 w-24 shrink-0 items-center justify-center self-center rounded-full bg-white/70 text-xl font-semibold text-slate-600 sm:self-auto"
            >
              {initials}
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-semibold text-slate-900">
                {student.name}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Grade {student.grade} student in class {student.className}.
              </p>
              <p className="mt-1 text-xs font-medium text-slate-700">
                Student ID: {student.studentId}
              </p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-700">
                <a
                  href={`mailto:${student.email}`}
                  className="inline-flex items-center gap-1.5 hover:underline"
                >
                  <span aria-hidden="true">✉</span>
                  {student.email}
                </a>
                <a
                  href={`tel:${student.phone.replace(/[^\d+]/g, "")}`}
                  className="inline-flex items-center gap-1.5 hover:underline"
                >
                  <span aria-hidden="true">☎</span>
                  {student.phone}
                </a>
              </div>
            </div>
          </section>

          <section
            aria-label={`${student.name} overview`}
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
            <h2 className="text-lg font-semibold">Student&apos;s Schedule</h2>
            <Link
              href="/list/lessons"
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              View lessons
            </Link>
          </div>
          <div className="mt-3 h-[520px]">
            <BigCalendar
              events={studentEvents}
              initialDate={studentEvents[0]?.start}
              variant="profile"
            />
          </div>
        </section>
      </main>

      <aside className="flex min-w-0 flex-col gap-3">
        <section className="rounded-xl bg-white p-4 shadow-sm">
          <h2 className="text-lg font-semibold">Shortcuts</h2>
          <nav
            aria-label="Student shortcuts"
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

        <Performance
          score={studentResult ? studentResult.score / 10 : null}
          periodLabel={
            studentResult
              ? `${studentResult.subject} exam · ${studentResult.examDate}`
              : "No results recorded"
          }
        />
        <Announcement variant="card" />
      </aside>
    </div>
  );
}
