import type { ReactNode } from "react";
import Sidebar from "@/components/dashboard/Sidebar";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f5f6f3] text-[#17201e] md:grid md:grid-cols-[230px_1fr] dark:bg-[#0e1514] dark:text-[#e6efec]">
      <Sidebar />
      <main className="mx-auto w-full max-w-6xl min-w-0 p-4 md:p-8">{children}</main>
    </div>
  );
}
