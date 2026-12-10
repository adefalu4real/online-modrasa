import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import Sidebar from "@/components/dashboard/Sidebar";
import { isAdmin } from "@/lib/auth/admin";

async function AdminGuard({ children }: { children: ReactNode }) {
  await connection();
  if (!(await isAdmin())) {
    redirect("/signin");
  }
  return <>{children}</>;
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f5f6f3] text-[#17201e] md:grid md:grid-cols-[230px_1fr] dark:bg-[#0e1514] dark:text-[#e6efec]">
      <Sidebar />
      <main className="mx-auto w-full max-w-6xl min-w-0 p-4 md:p-8">
        <Suspense
          fallback={
            <div className="rounded-xl border border-[#dfe4e0] bg-white p-8 text-sm text-[#5d6a66] dark:border-[#26373a] dark:bg-[#152220]">
              Verifying administrator access...
            </div>
          }
        >
          <AdminGuard>{children}</AdminGuard>
        </Suspense>
      </main>
    </div>
  );
}
