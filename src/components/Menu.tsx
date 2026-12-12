import Link from "next/link";
import Icon, { type IconName as AssetIconName } from "@/components/Icon";

type MenuIconName =
  | "home"
  | "teachers"
  | "students"
  | "parents"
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

const menuItems: { label: string; href: string; icon: MenuIconName }[] = [
  { label: "Home", href: "/admin", icon: "home" },
  { label: "Teachers", href: "/list/teachers", icon: "teachers" },
  { label: "Students", href: "/list/students", icon: "students" },
  { label: "Parents", href: "/list/parents", icon: "parents" },
  { label: "Subjects", href: "/list/subjects", icon: "subjects" },
  { label: "Classes", href: "/list/classes", icon: "classes" },
  { label: "Lessons", href: "/list/lessons", icon: "lessons" },
  { label: "Exams", href: "/list/exams", icon: "exams" },
  { label: "Assignments", href: "/list/assignments", icon: "assignments" },
  { label: "Results", href: "/results", icon: "results" },
  { label: "Attendance", href: "/attendance", icon: "attendance" },
  { label: "Events", href: "/list/events", icon: "events" },
  { label: "Messages", href: "/messages", icon: "messages" },
  { label: "Announcements", href: "/announcements", icon: "announcements" },
];

const otherItems: { label: string; href: string; icon: MenuIconName }[] = [
  { label: "Profile", href: "/profile", icon: "profile" },
  { label: "Settings", href: "/settings", icon: "settings" },
  { label: "Logout", href: "/logout", icon: "logout" },
];

function MenuLink({
  item,
}: {
  item: { label: string; href: string; icon: MenuIconName };
}) {
  return (
    <li>
      <Link
        href={item.href}
        className="flex h-8 items-center gap-3 rounded px-1 text-[13px] transition-colors hover:bg-[var(--lama-sky)] hover:text-gray-900"
      >
        <Icon
          name={iconAssets[item.icon]}
          className="h-[18px] w-[18px] shrink-0"
        />
        <span className="whitespace-nowrap">{item.label}</span>
      </Link>
    </li>
  );
}

export default function Menu() {
  return (
    <nav aria-label="Main navigation">
      <p className="mb-3 px-1 text-[11px] font-medium text-gray-400">MENU</p>
      <ul className="space-y-0.5">
        {menuItems.map((item) => (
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
