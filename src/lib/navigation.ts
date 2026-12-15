export type NavigationItem = {
  label: string;
  href: string;
  keywords: string[];
};

export const dashboardNavigation: NavigationItem[] = [
  { label: "Home", href: "/admin", keywords: ["dashboard", "overview", "admin"] },
  { label: "Teachers", href: "/list/teachers", keywords: ["teacher", "staff", "instructors"] },
  { label: "Students", href: "/list/students", keywords: ["student", "pupil"] },
  { label: "Parents", href: "/list/parents", keywords: ["parent", "guardian", "family"] },
  { label: "Subjects", href: "/list/subjects", keywords: ["subject", "course"] },
  { label: "Classes", href: "/list/classes", keywords: ["class", "grade", "classroom"] },
  { label: "Lessons", href: "/list/lessons", keywords: ["lesson", "schedule", "timetable"] },
  { label: "Exams", href: "/list/exams", keywords: ["exam", "test", "assessment"] },
  { label: "Assignments", href: "/list/assignments", keywords: ["assignment", "homework"] },
  { label: "Results", href: "/results", keywords: ["result", "score", "mark", "grade"] },
  { label: "Events", href: "/list/events", keywords: ["event", "calendar", "activity"] },
  { label: "Announcements", href: "/announcements", keywords: ["announcement", "news", "notice"] },
];
