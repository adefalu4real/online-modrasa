
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { assignMatricNumber } from "@/lib/matric-number";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/student/dashboard";

  // Only allow internal redirect paths.
  const safeNext =
    next.startsWith("/") && !next.startsWith("//")
      ? next
      : "/student/dashboard";

  if (!code) {
    return NextResponse.redirect(
      `${origin}/signin?error=missing_code`
    );
  }

  const supabase = await createClient();

  const { error } =
    await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("Session exchange error:", error);

    return NextResponse.redirect(
      `${origin}/signin?error=verification_failed`
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return NextResponse.redirect(
      `${origin}/signin?error=user_not_found`
    );
  }

  const metadata = user.user_metadata ?? {};

  const fullName = metadata.fullName;
  const phone = metadata.phone;
  const guardianName = metadata.guardianName;
  const guardianPhone = metadata.guardianPhone;
  const course = metadata.course;
  const lecturerGender = metadata.lecturerGender;
  const notes = metadata.notes;

  if (
    typeof fullName !== "string" ||
    typeof phone !== "string" ||
    typeof guardianName !== "string" ||
    typeof guardianPhone !== "string" ||
    typeof course !== "string"
  ) {
    return NextResponse.redirect(
      `${origin}/complete-registration`
    );
  }

  const gender =
    lecturerGender === "male"
      ? "MALE"
      : lecturerGender === "female"
        ? "FEMALE"
        : "NO_PREFERENCE";

  try {
    // Save or update the student record.
    const student = await prisma.student.upsert({
      where: {
        email: user.email.toLowerCase(),
      },

      update: {
        authUserId: user.id,
        fullName,
        phone,
        guardianName,
        guardianPhone,
        course,
        lecturerGender: gender,
        notes: typeof notes === "string" ? notes : null,
      },

      create: {
        authUserId: user.id,
        fullName,
        email: user.email.toLowerCase(),
        phone,
        guardianName,
        guardianPhone,
        course,
        lecturerGender: gender,
        notes: typeof notes === "string" ? notes : null,
      },
    });

    // Assign a permanent matric number.
    const matricNumber = await assignMatricNumber(
      student.id,
      student.course
    );

    console.log("Student registration successful:", matricNumber);

  } catch (error) {
    console.error("Student registration error:", error);

    return NextResponse.redirect(
      `${origin}/complete-registration?error=registration_failed`
    );
  }

  return NextResponse.redirect(`${origin}${safeNext}`);
}
