type UserCardType = "students" | "teacher" | "parent" | "staff";

const userCardData: Record<
  UserCardType,
  { label: string; count: string; colorClass: string }
> = {
  students: {
    label: "Students",
    count: "6,123",
    colorClass: "bg-lamaPurple",
  },
  teacher: {
    label: "Teachers",
    count: "1,123",
    colorClass: "bg-lamaYellow",
  },
  parent: {
    label: "Parents",
    count: "1,123",
    colorClass: "bg-lamaPurple",
  },
  staff: {
    label: "Staffs",
    count: "1,123",
    colorClass: "bg-lamaYellow",
  },
};

const UserCard = ({ type }: { type: UserCardType }) => {
  const { label, count, colorClass } = userCardData[type];

  return (
    <article
      className={`min-w-0 rounded-2xl p-4 text-slate-900 ${colorClass}`}
    >
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-white/80 px-2 py-1 text-[10px] font-medium text-emerald-700">
          2024/25
        </span>
        <span aria-hidden="true" className="text-sm font-bold text-white">
          •••
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold leading-none">{count}</p>
      <p className="mt-3 text-sm text-slate-600">{label}</p>
    </article>
  );
};

export default UserCard;
