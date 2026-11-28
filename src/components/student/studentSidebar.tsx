"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const menuItems = [
  { label: "Overview", href: "#overview", icon: "▦" },
  { label: "My Courses", href: "#courses", icon: "▤" },
  { label: "My Profile", href: "#profile", icon: "♙" },
  { label: "Student ID Card", href: "#student-id", icon: "▣" },
  { label: "Settings", href: "#settings", icon: "⚙" },
];

export default function StudentSidebar() {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();

    await supabase.auth.signOut();

    router.replace("/signin");
    router.refresh();
  }

  return (
    <aside className="flex min-h-screen w-full flex-col bg-[#173e31] text-white md:fixed md:left-0 md:top-0 md:w-64">
      <div className="border-b border-white/10 px-6 py-7">
        <h2 className="text-xl font-bold tracking-wide">
          Online Madrasah
        </h2>

        <p className="mt-1 text-xs text-[#d6bd80]">
          Student Portal
        </p>
      </div>

      <nav className="flex-1 px-4 py-6">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-white/50">
          Menu
        </p>

        <div className="space-y-2">
          {menuItems.map((item, index) => (
            <a
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                index === 0
                  ? "bg-[#d6bd80] font-semibold text-[#173e31]"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="border-t border-white/10 p-4">
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-200 transition hover:bg-red-500/10 hover:text-red-100"
        >
          <span className="text-lg">↪</span>
          Sign Out
        </button>
      </div>
    </aside>
  );
}