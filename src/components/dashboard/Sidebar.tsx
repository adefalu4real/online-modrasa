"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/students", label: "Students" },
  { href: "/dashboard/courses", label: "Courses" },
  { href: "/dashboard/classes", label: "Class schedule" },
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <aside className="flex items-center gap-1 overflow-x-auto bg-[#0f3d3a] p-3 text-[#cfe3df] md:sticky md:top-0 md:h-screen md:flex-col md:items-stretch md:gap-1.5 md:p-4 dark:bg-[#091f1e]">
      <div className="hidden px-2.5 pb-5 font-serif text-xl text-white md:block">
        Online Madrasah
        <small className="block font-sans text-xs opacity-75">Admin dashboard</small>
      </div>
      <nav aria-label="Dashboard" className="flex gap-1 md:flex-col">
        {links.map((l) => {
          const current = l.href === "/dashboard" ? path === l.href : path.startsWith(l.href);
          return (
            <Link key={l.href} href={l.href} aria-current={current ? "page" : undefined}
              className={`whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium hover:bg-white/10 ${current ? "bg-white/10 text-white md:shadow-[inset_3px_0_0_#b8892b]" : ""}`}>
              {l.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
