
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/students", label: "Students" },
  { href: "/dashboard/courses", label: "Courses" },
  { href: "/dashboard/classes", label: "Class schedule" },
  { href: "/dashboard/passports", label: "Passport Verification" },
  { href: "/dashboard/announcements", label: "Announcements" },
  { href: "/dashboard/inquiries", label: "Inquiries" },
];

export default function Sidebar() {
  const path = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    try {
      setSigningOut(true);

      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      router.replace("/signin");
      router.refresh();
    } catch (error) {
      console.error("Sign out error:", error);
      alert("Could not sign out. Please try again.");
      setSigningOut(false);
    }
  }

  return (
    <aside className="flex items-center gap-1 overflow-x-auto bg-[#0f3d3a] p-3 text-[#cfe3df] md:sticky md:top-0 md:h-screen md:flex-col md:items-stretch md:gap-1.5 md:p-4 dark:bg-[#091f1e]">

      {/* Noorul Ilm Branding */}
      <div className="hidden px-2 pb-5 text-center md:block">
        <Image
          src="/images/noorul-ilm-logo.png"
          alt="Noorul Ilm Online Madrasah"
          width={64}
          height={64}
          priority
          
          className="h-14 w-14 rounded-full object-contain"
                                      
        />

        <p className="mt-2 text-xs text-[#d9bd78]">
          Admin Dashboard
        </p>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Dashboard"
        className="flex gap-1 md:flex-col md:gap-1.5"
      >
        {links.map((link) => {
          const current =
            link.href === "/dashboard"
              ? path === link.href
              : path.startsWith(link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={current ? "page" : undefined}
              className={`whitespace-nowrap rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-white/10 ${
                current
                  ? "bg-white/10 text-white md:shadow-[inset_3px_0_0_#b8892b]"
                  : "text-[#cfe3df]"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      {/* Sign Out */}
      <button
        type="button"
        onClick={handleSignOut}
        disabled={signingOut}
        className="ml-2 shrink-0 rounded-md border border-[#d9bd78]/40 px-4 py-2.5 text-sm font-semibold text-[#d9bd78] transition-colors hover:bg-red-500/15 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 md:ml-0 md:mt-auto md:w-full"
      >
        {signingOut ? "Signing out..." : "Sign Out"}
      </button>
    </aside>
  );
}
