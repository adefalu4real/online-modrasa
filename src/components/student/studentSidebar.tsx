"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Calendar,
  IdCard,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Settings,
  ShieldCheck,
  TrendingUp,
  User,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const menuItems = [
  { label: "Overview", href: "#overview", icon: LayoutDashboard },
  { label: "My Courses", href: "#courses", icon: BookOpen },
  { label: "Class Schedule", href: "#schedule", icon: Calendar },
  { label: "Learning Progress", href: "#progress", icon: TrendingUp },
  { label: "Announcements", href: "#announcements", icon: Megaphone },
  { label: "Passport", href: "#passport", icon: ShieldCheck },
  { label: "Student ID Card", href: "#student-id", icon: IdCard },
  { label: "My Profile", href: "#profile", icon: User },
  { label: "Settings", href: "#settings", icon: Settings },
];

export default function StudentSidebar() {
  const router = useRouter();
  const [activeHref, setActiveHref] = useState("#overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/signin");
    router.refresh();
  }

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between bg-[#173e31] px-4 py-3.5 text-white shadow md:hidden">
        <div>
          <p className="text-base font-bold">Online Madrasah</p>
          <p className="text-[11px] text-[#d6bd80]">Student Portal</p>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="rounded-lg p-2 hover:bg-white/10"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-white/10 bg-[#173e31] px-4 pb-4 text-white md:hidden">
          <nav className="grid grid-cols-2 gap-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = activeHref === item.href;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => {
                    setActiveHref(item.href);
                    setMobileOpen(false);
                  }}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition ${
                    active
                      ? "bg-[#d6bd80] font-semibold text-[#173e31]"
                      : "text-white/85 hover:bg-white/10"
                  }`}
                >
                  <Icon size={15} />
                  {item.label}
                </a>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-red-300/30 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/10"
          >
            <LogOut size={14} />
            {signingOut ? "Signing out..." : "Sign Out"}
          </button>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden min-h-screen w-64 flex-col bg-[#173e31] text-white md:fixed md:left-0 md:top-0 md:flex">
        <div className="border-b border-white/10 px-6 py-7">
          <h2 className="text-xl font-bold tracking-wide">Online Madrasah</h2>
          <p className="mt-1 text-xs text-[#d6bd80]">Student Portal</p>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-white/50">
            Menu
          </p>

          <div className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = activeHref === item.href;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setActiveHref(item.href)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition ${
                    active
                      ? "bg-[#d6bd80] font-semibold text-[#173e31]"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={17} />
                  {item.label}
                </a>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-white/10 p-4">
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-200 transition hover:bg-red-500/10 hover:text-red-100 disabled:opacity-50"
          >
            <LogOut size={17} />
            {signingOut ? "Signing out..." : "Sign Out"}
          </button>
        </div>
      </aside>
    </>
  );
}
