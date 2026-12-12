import { currentUser, unreadAnnouncementCount } from "@/lib/data";
import Icon from "@/components/Icon";

export default function Topbar() {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-gray-100 bg-white px-4 md:px-6">
      <label className="relative w-36 shrink sm:w-48 md:w-52">
        <span className="sr-only">Search</span>
        <Icon
          name="search"
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
        />
        <input
          type="search"
          placeholder="Search..."
          className="h-10 w-full rounded-full border border-gray-200 bg-gray-50 pl-9 pr-3 text-sm outline-none placeholder:text-gray-400 focus:border-violet-300"
        />
      </label>

      <div className="ml-auto flex items-center gap-2 sm:gap-4">
        <button
          type="button"
          aria-label="Messages"
          className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
        >
          <Icon name="messages" className="h-5 w-5" />
        </button>

        <button
          type="button"
          aria-label={`Announcements, ${unreadAnnouncementCount} unread`}
          className="relative rounded-full p-2 text-gray-500 hover:bg-gray-100"
        >
          <Icon name="announcements" className="h-5 w-5" />
          {unreadAnnouncementCount > 0 && (
            <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-lamaPurple px-1 text-[10px] font-semibold text-slate-800">
              {unreadAnnouncementCount}
            </span>
          )}
        </button>

        <div className="flex items-center gap-2">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium leading-tight text-gray-900">
              {currentUser.name}
            </p>
            <p className="text-xs leading-tight text-gray-500">
              {currentUser.role}
            </p>
          </div>
          <div
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-600 text-white"
          >
            <Icon name="profile" className="h-6 w-6" />
          </div>
        </div>
      </div>
    </header>
  );
}
