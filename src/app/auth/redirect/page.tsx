
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/auth/admin";

type AuthRedirectProps = {
  searchParams: Promise<{
    portal?: string;
  }>;
};

async function AuthRedirectContent({
  searchParams,
}: AuthRedirectProps): Promise<React.ReactNode> {
  await connection();

  const { portal } = await searchParams;

  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/signin");
  }

  const admin = await isAdmin();

  // Admin portal
  if (portal === "admin") {
    if (!admin) {
      await supabase.auth.signOut();
      redirect("/admin/login?error=not_admin");
    }

    redirect("/dashboard");
  }

  // Student portal
  if (portal === "student") {
    if (admin) {
      await supabase.auth.signOut();
      redirect("/student/login?error=not_student");
    }

    redirect("/student/dashboard");
  }

  // Backward compatibility for existing sign-in links
  if (admin) {
    redirect("/dashboard");
  }

  redirect("/student/dashboard");

  return null;
}

function RedirectLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF8F1]">
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#064E3B] border-t-transparent" />
        <p className="text-sm text-[#064E3B]">
          Checking your account...
        </p>
      </div>
    </main>
  );
}

export default function AuthRedirectPage({
  searchParams,
}: AuthRedirectProps) {
  return (
    <Suspense fallback={<RedirectLoading />}>
      <AuthRedirectContent searchParams={searchParams} />
    </Suspense>
  );
}
