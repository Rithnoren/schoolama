export type IconName =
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
  | "logout"
  | "school-logo"
  | "search"
  | "filter"
  | "sort"
  | "add"
  | "eye"
  | "trash"
  | "edit";

type IconProps = {
  name: IconName;
  className: string;
};

const Icon = ({ name, className }: IconProps) => (
  <svg
    aria-hidden="true"
    className={className}
    focusable="false"
    viewBox="0 0 24 24"
    fill="none"
  >
    <use href={`/icons/${name}.svg#icon`} />
  </svg>
);

export default Icon;
