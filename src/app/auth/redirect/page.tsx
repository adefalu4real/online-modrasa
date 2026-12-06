
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/auth/admin";

async function AuthRedirectContent(): Promise<React.ReactNode>  {
 
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/signin");
  }

  if (await isAdmin()) {
    redirect("/dashboard");
  }

  redirect("/student/dashboard");
  return null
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

export default function AuthRedirectPage() {
  return (
    <Suspense fallback={<RedirectLoading />}>
      <AuthRedirectContent />
    </Suspense>
  );
}
