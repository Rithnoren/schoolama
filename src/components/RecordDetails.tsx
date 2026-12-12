import Link from "next/link";

type RecordDetailsProps = {
  label: string;
  title: string;
  subtitle: string;
  backHref: string;
  record: object;
};

const formatLabel = (value: string) =>
  value
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (character) => character.toUpperCase());

const formatValue = (value: unknown): string => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item)).join(", ");
  }
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }
  return "—";
};

export default function RecordDetails({
  label,
  title,
  subtitle,
  backHref,
  record,
}: RecordDetailsProps) {
  const details = Object.entries(record).filter(([key]) => key !== "id");

  return (
    <main className="p-4">
      <Link
        href={backHref}
        className="text-sm font-medium text-slate-500 hover:text-slate-900 hover:underline"
      >
        Back to {label.toLowerCase()} list
      </Link>
      <section className="mt-4 max-w-3xl rounded-xl bg-white p-5 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          {label} details
        </p>
        <h1 className="mt-1 text-xl font-semibold text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        <dl className="mt-5 grid gap-3 sm:grid-cols-2">
          {details.map(([key, value]) => (
            <div key={key} className="rounded-lg bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">{formatLabel(key)}</dt>
              <dd className="mt-1 break-words text-sm font-medium text-slate-800">
                {formatValue(value)}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
