"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SignInButton, SignUpButton, Show, UserButton, useUser } from "@clerk/nextjs";
import { unreadAnnouncementCount } from "@/lib/data";
import Icon from "@/components/Icon";
import { dashboardNavigation } from "@/lib/navigation";
import { useAppRole } from "@/components/AppRoleProvider";

export default function Topbar() {
  const router = useRouter();
  const { user } = useUser();
  const role = useAppRole();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return dashboardNavigation.filter((item) =>
      [item.label, ...item.keywords].join(" ").toLowerCase().includes(normalized),
    );
  }, [query]);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  const navigateTo = (href: string) => {
    router.push(href);
    setQuery("");
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-gray-100 bg-white px-4 md:px-6">
      <div ref={containerRef} className="relative w-36 shrink sm:w-48 md:w-52">
        <label htmlFor="global-dashboard-search" className="sr-only">
          Search dashboard pages
        </label>
        <Icon
          name="search"
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
        />
        <input
          id="global-dashboard-search"
          type="search"
          aria-label="Search dashboard pages"
          aria-controls="global-search-results"
          aria-expanded={open && query.trim().length > 0}
          aria-activedescendant={
            open && results.length > 0 ? `global-search-result-${activeIndex}` : undefined
          }
          role="combobox"
          placeholder="Search pages..."
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
              return;
            }
            if (!results.length) return;
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActiveIndex((index) => (index + 1) % results.length);
              setOpen(true);
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setActiveIndex((index) => (index - 1 + results.length) % results.length);
              setOpen(true);
            } else if (event.key === "Enter") {
              event.preventDefault();
              navigateTo(results[activeIndex]?.href ?? results[0].href);
            }
          }}
          className="h-10 w-full rounded-full border border-gray-200 bg-gray-50 pl-9 pr-3 text-sm outline-none placeholder:text-gray-400 focus:border-violet-300"
        />
        {open && query.trim() && (
          <div
            id="global-search-results"
            role="listbox"
            aria-label="Matching dashboard pages"
            className="absolute left-0 right-0 top-12 z-50 min-w-56 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
          >
            {results.length > 0 ? (
              results.map((item, index) => (
                <button
                  id={`global-search-result-${index}`}
                  key={item.href}
                  type="button"
                  role="option"
                  aria-selected={index === activeIndex}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => navigateTo(item.href)}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm ${
                    index === activeIndex
                      ? "bg-lamaPurpleLight text-slate-900"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon name="search" className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              ))
            ) : (
              <p className="px-3 py-2 text-sm text-slate-500">No pages found.</p>
            )}
          </div>
        )}
      </div>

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
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button
                type="button"
                className="rounded-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Sign in
              </button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button
                type="button"
                className="rounded-full bg-violet-600 px-3 py-2 text-xs font-medium text-white hover:bg-violet-700"
              >
                Sign up
              </button>
            </SignUpButton>
          </Show>
          <Show when="signed-in">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium leading-tight text-gray-900">
                {user?.fullName ||
                  user?.username ||
                  user?.primaryEmailAddress?.emailAddress ||
                  "Account"}
              </p>
              <p className="text-xs capitalize leading-tight text-gray-500">{role}</p>
            </div>
            <UserButton />
          </Show>
        </div>
      </div>
    </header>
  );
}
