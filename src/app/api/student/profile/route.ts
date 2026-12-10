import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

function normalizeGender(value: unknown) {
  if (value === "male" || value === "MALE") return "MALE";
  if (value === "female" || value === "FEMALE") return "FEMALE";
  if (value === "no-preference" || value === "NO_PREFERENCE") {
    return "NO_PREFERENCE";
  }
  return null;
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user || !user.email) {
      return NextResponse.json(
        { error: "Please sign in to update your profile." },
        { status: 401 }
      );
    }

    const student = await prisma.student.findFirst({
      where: {
        OR: [{ authUserId: user.id }, { email: user.email.toLowerCase() }],
      },
      select: { id: true },
    });

    if (!student) {
      return NextResponse.json(
        { error: "Student profile not found." },
        { status: 404 }
      );
    }

    const body = await request.json();

    const phone = String(body.phone ?? "").trim();
    const guardianName = String(body.guardianName ?? "").trim();
    const guardianPhone = String(body.guardianPhone ?? "").trim();
    const guardianEmail =
      typeof body.guardianEmail === "string"
        ? body.guardianEmail.trim() || null
        : null;
    const lecturerGender = normalizeGender(body.lecturerGender);
    const notes =
      typeof body.notes === "string" ? body.notes.trim() || null : null;

    if (!phone || !guardianName || !guardianPhone) {
      return NextResponse.json(
        { error: "Phone, guardian name, and guardian phone are required." },
        { status: 400 }
      );
    }

    if (
      guardianEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guardianEmail)
    ) {
      return NextResponse.json(
        { error: "Enter a valid guardian email address." },
        { status: 400 }
      );
    }

    if (!lecturerGender) {
      return NextResponse.json(
        { error: "Invalid lecturer preference." },
        { status: 400 }
      );
    }

    const updated = await prisma.student.update({
      where: { id: student.id },
      data: {
        authUserId: user.id,
        phone,
        guardianName,
        guardianPhone,
        guardianEmail,
        lecturerGender,
        notes,
      },
      select: {
        id: true,
        phone: true,
        guardianName: true,
        guardianPhone: true,
        guardianEmail: true,
        lecturerGender: true,
        notes: true,
      },
    });

    return NextResponse.json({
      message: "Your settings have been saved.",
      student: updated,
    });
  } catch (error) {
    console.error("Student profile update error:", error);
    return NextResponse.json(
      { error: "Could not update your settings. Please try again." },
      { status: 500 }
    );
  }
}
