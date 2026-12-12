import Link from "next/link";
import Icon from "@/components/Icon";

export default function Navbar() {
  return (
    <Link href="/admin" className="mb-8 flex items-center gap-2 px-1">
      <Icon name="school-logo" className="h-7 w-7 shrink-0" />
      <span className="whitespace-nowrap text-sm font-bold text-gray-900">
        Schoolama
      </span>
    </Link>
  );
}