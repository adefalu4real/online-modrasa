
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function isAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  // Confirm that the user is authenticated and their email is verified.
  if (error || !user || !user.email || !user.email_confirmed_at) {
    return false;
  }

  // Check whether this authenticated user exists in our admin database.
  const admin = await prisma.admin.findUnique({
    where: {
      authUserId: user.id,
    },
    select: {
      isActive: true,
    },
  });

  return admin?.isActive === true;
}
