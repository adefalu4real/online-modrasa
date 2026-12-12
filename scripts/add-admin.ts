
import { loadEnvConfig } from "@next/env";

// Load environment variables from .env.local
loadEnvConfig(process.cwd());

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  const fullName = process.argv[3]?.trim() || null;
  const role = process.argv[4] || "ADMIN";

  if (!email || !email.includes("@")) {
    throw new Error(
      'Usage: npx tsx scripts/add-admin.ts "admin@example.com" "Admin Name" SUPER_ADMIN'
    );
  }

  if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
    throw new Error("Role must be ADMIN or SUPER_ADMIN.");
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local."
    );
  }

  // Import after loading environment variables.
  const { createClient } = await import("@supabase/supabase-js");
  const { prisma } = await import("../src/lib/prisma");

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  try {
    console.log("Searching for the Supabase Auth account...");

    let authUser = null;
    let page = 1;
    const perPage = 1000;

    while (!authUser) {
      const { data, error } = await supabase.auth.admin.listUsers({
        page,
        perPage,
      });

      if (error) {
        throw new Error(`Unable to retrieve users: ${error.message}`);
      }

      authUser =
        data.users.find(
          (user) => user.email?.toLowerCase() === email
        ) ?? null;

      if (data.users.length < perPage) {
        break;
      }

      page++;
    }

    if (!authUser) {
      throw new Error(
        `No Supabase Auth account was found for ${email}.`
      );
    }

    if (!authUser.email_confirmed_at) {
      throw new Error(
        "This account has not verified its email address. Verify it before making it an administrator."
      );
    }

    console.log("Account found and email verified.");
    console.log("Adding administrator record...");

    const admin = await prisma.admin.upsert({
      where: {
        authUserId: authUser.id,
      },
      update: {
        email,
        fullName,
        role,
        isActive: true,
      },
      create: {
        authUserId: authUser.id,
        email,
        fullName,
        role,
        isActive: true,
      },
    });

    console.log("\nAdministrator successfully registered!");
    console.log("--------------------------------");
    console.log("Email:", admin.email);
    console.log("Name:", admin.fullName ?? "Not provided");
    console.log("Role:", admin.role);
    console.log("Active:", admin.isActive);
    console.log("--------------------------------");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("\nAdministrator registration failed:");
  console.error(error.message);
  process.exitCode = 1;
});
