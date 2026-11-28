
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/auth/admin";

export default async function AuthRedirectPage() {
  // Wait for the incoming request before accessing cookies.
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
}
