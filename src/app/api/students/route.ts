
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth/admin";

// GET: Fetch all students
export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 403 }
    );
  }

  try {
    const students = await prisma.student.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(students);
  } catch (error) {
    console.error("Fetch students error:", error);

    return NextResponse.json(
      { error: "Could not fetch students." },
      { status: 500 }
    );
  }
}

// POST: Add a student
export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();

    const requiredFields = [
      "fullName",
      "email",
      "phone",
      "guardianName",
      "guardianPhone",
      "course",
    ];

    for (const field of requiredFields) {
      if (
        typeof body[field] !== "string" ||
        !body[field].trim()
      ) {
        return NextResponse.json(
          { error: `${field} is required.` },
          { status: 400 }
        );
      }
    }

    const lecturerGender =
      body.lecturerGender === "male"
        ? "MALE"
        : body.lecturerGender === "female"
          ? "FEMALE"
          : "NO_PREFERENCE";

    const student = await prisma.student.create({
      data: {
        fullName: body.fullName.trim(),
        email: body.email.trim().toLowerCase(),
        phone: body.phone.trim(),
        guardianName: body.guardianName.trim(),
        guardianPhone: body.guardianPhone.trim(),
        course: body.course.trim(),
        lecturerGender,
        notes:
          typeof body.notes === "string"
            ? body.notes.trim() || null
            : null,
      },
    });

    return NextResponse.json(student, { status: 201 });
  } catch (error) {
    console.error("Add student error:", error);

    return NextResponse.json(
      {
        error:
          "Could not add student. The email may already be registered.",
      },
      { status: 400 }
    );
  }
}

// PATCH: Pause or resume a student
export async function PATCH(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 403 }
    );
  }

  try {
    const { id, status } = await request.json();

    if (
      typeof id !== "string" ||
      !["TRIAL", "ACTIVE", "PAUSED"].includes(status)
    ) {
      return NextResponse.json(
        { error: "Invalid student ID or status." },
        { status: 400 }
      );
    }

    const student = await prisma.student.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json(student);
  } catch (error) {
    console.error("Update student error:", error);

    return NextResponse.json(
      { error: "Could not update student." },
      { status: 400 }
    );
  }
}

// DELETE: Remove a student
export async function DELETE(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 403 }
    );
  }

  try {
    const { id } = await request.json();

    if (typeof id !== "string" || !id) {
      return NextResponse.json(
        { error: "Invalid student ID." },
        { status: 400 }
      );
    }

    await prisma.student.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete student error:", error);

    return NextResponse.json(
      { error: "Could not remove student." },
      { status: 400 }
    );
  }
}
