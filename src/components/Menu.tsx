"use client";

import Link from "next/link";
import Icon, { type IconName as AssetIconName } from "@/components/Icon";
import { useAppRole } from "@/components/AppRoleProvider";

type MenuIconName =
  | "home"
  | "teachers"
  | "students"
  | "parents"
  | "users"
  | "subjects"
  | "classes"
  | "lessons"
  | "exams"
  | "assignments"
  | "results"
  | "attendance"
  | "events"
  | "messages"
  | "announcements"
  | "profile"
  | "settings"
  | "logout";

const iconAssets: Record<MenuIconName, AssetIconName> = {
  home: "home",
  teachers: "teachers",
  students: "students",
  parents: "parents",
  users: "profile",
  subjects: "subjects",
  classes: "classes",
  lessons: "lessons",
  exams: "exams",
  assignments: "assignments",
  results: "results",
  attendance: "attendance",
  events: "events",
  messages: "messages",
  announcements: "announcements",
  profile: "profile",
  settings: "settings",
  logout: "logout",
};

type MenuItem = {
  label: string;
  href: string;
  icon: MenuIconName;
  comingSoon?: boolean;
};

const menuItems: MenuItem[] = [
  { label: "Home", href: "/admin", icon: "home" },
  { label: "Teachers", href: "/list/teachers", icon: "teachers" },
  { label: "Students", href: "/list/students", icon: "students" },
  { label: "Parents", href: "/list/parents", icon: "parents" },
  { label: "Users", href: "/list/users", icon: "users" },
  { label: "Subjects", href: "/list/subjects", icon: "subjects" },
  { label: "Classes", href: "/list/classes", icon: "classes" },
  { label: "Lessons", href: "/list/lessons", icon: "lessons" },
  { label: "Exams", href: "/list/exams", icon: "exams" },
  { label: "Assignments", href: "/list/assignments", icon: "assignments" },
  { label: "Results", href: "/results", icon: "results" },
  { label: "Attendance", href: "/attendance", icon: "attendance", comingSoon: true },
  { label: "Events", href: "/list/events", icon: "events" },
  { label: "Messages", href: "/messages", icon: "messages", comingSoon: true },
  { label: "Announcements", href: "/announcements", icon: "announcements" },
];

const otherItems: MenuItem[] = [
  { label: "Profile", href: "/profile", icon: "profile", comingSoon: true },
  { label: "Settings", href: "/settings", icon: "settings", comingSoon: true },
  { label: "Logout", href: "/logout", icon: "logout", comingSoon: true },
];

function MenuLink({ item }: { item: MenuItem }) {
  const content = (
    <>
      <Icon
        name={iconAssets[item.icon]}
        className="h-[18px] w-[18px] shrink-0"
      />
      <span className="whitespace-nowrap">{item.label}</span>
    </>
  );

  if (item.comingSoon) {
    return (
      <li>
        <span
          aria-disabled="true"
          title="Coming soon"
          className="flex h-8 cursor-not-allowed items-center gap-3 rounded px-1 text-[13px] opacity-50"
        >
          {content}
        </span>
      </li>
    );
  }

  return (
    <li>
      <Link
        href={item.href}
        className="flex h-8 items-center gap-3 rounded px-1 text-[13px] transition-colors hover:bg-[var(--lama-sky)] hover:text-gray-900"
      >
        {content}
      </Link>
    </li>
  );
}

export default function Menu() {
  const role = useAppRole();
  const visibleMenuItems = menuItems.filter((item) => {
    if (role === "admin") return true;
    if (role === "teacher") {
      return ["Home", "Students", "Subjects", "Classes", "Lessons", "Exams", "Assignments", "Results", "Events", "Announcements"].includes(item.label);
    }
    if (role === "parent") {
      return ["Home", "Students", "Teachers", "Results", "Announcements"].includes(item.label);
    }
    return ["Home", "Lessons", "Exams", "Assignments", "Results", "Events", "Announcements"].includes(item.label);
  }).map((item) => item.label === "Home" ? { ...item, href: `/${role}` } : item);

  return (
    <nav aria-label="Main navigation">
      <p className="mb-3 px-1 text-[11px] font-medium text-gray-400">MENU</p>
      <ul className="space-y-0.5">
        {visibleMenuItems.map((item) => (
          <MenuLink key={item.label} item={item} />
        ))}
      </ul>

      <p className="mb-3 mt-4 px-1 text-[11px] font-medium text-gray-400">
        OTHER
      </p>
      <ul className="space-y-0.5">
        {otherItems.map((item) => (
          <MenuLink key={item.label} item={item} />
        ))}
      </ul>
    </nav>
  );
}
