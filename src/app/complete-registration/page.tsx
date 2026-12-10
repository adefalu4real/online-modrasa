import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import CompleteRegistrationForm from "./CompleteRegistrationForm";

export const metadata = {
  title: "Complete Registration · Noorul Ilm Online Madrasah",
};

async function CompleteRegistrationContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    redirect("/signin");
  }

  const resolvedSearchParams = await searchParams;
  const meta = user.user_metadata ?? {};

  return (
    <CompleteRegistrationForm
      email={user.email}
      initialError={resolvedSearchParams.error}
      initialFullName={typeof meta.fullName === "string" ? meta.fullName : ""}
      initialPhone={typeof meta.phone === "string" ? meta.phone : ""}
      initialGuardianName={
        typeof meta.guardianName === "string" ? meta.guardianName : ""
      }
      initialGuardianPhone={
        typeof meta.guardianPhone === "string" ? meta.guardianPhone : ""
      }
    />
  );
}

export default function CompleteRegistrationPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <main className="min-h-screen bg-[#f5f7f3] px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <Suspense
          fallback={
            <div className="rounded-3xl bg-white p-10 text-center text-sm text-gray-500 shadow">
              Loading your registration form...
            </div>
          }
        >
          <CompleteRegistrationContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
