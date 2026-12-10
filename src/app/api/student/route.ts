
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth/admin";
import { assignCategoryMatricNumber } from "@/lib/matric-number";

const studentStatuses = ["TRIAL", "ACTIVE", "PAUSED"] as const;

const feeStatuses = ["PAID", "DUE", "OVERDUE"] as const;

function normalizeGender(value: unknown) {
  if (value === "male" || value === "MALE") return "MALE";

  if (value === "female" || value === "FEMALE") return "FEMALE";

  if (value === "no-preference" || value === "NO_PREFERENCE") {
    return "NO_PREFERENCE";
  }

  return null;
}

function normalizeFeeStatus(value: unknown) {
  if (typeof value !== "string") return null;

  const normalized = value.toUpperCase();

  return feeStatuses.includes(
    normalized as (typeof feeStatuses)[number]
  )
    ? (normalized as (typeof feeStatuses)[number])
    : null;
}

// GET: Fetch all students, including their category registrations and subjects.
export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 403 }
    );
  }

  try {
    const students = await prisma.student.findMany({
      include: {
        categoryRegistrations: {
          orderBy: {
            createdAt: "asc",
          },
          include: {
            enrollments: {
              orderBy: {
                createdAt: "asc",
              },
              include: {
                course: {
                  select: {
                    id: true,
                    name: true,
                    slug: true,
                    category: true,
                    tutor: true,
                    fee: true,
                    duration: true,
                    status: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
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

    const lecturerGender = normalizeGender(body.lecturerGender);

    if (!lecturerGender) {
      return NextResponse.json(
        { error: "Invalid lecturer preference." },
        { status: 400 }
      );
    }

    const rawCourse = body.course.trim();
    const matchedCourse = await prisma.course.findFirst({
      where: {
        OR: [{ id: rawCourse }, { name: rawCourse }, { slug: rawCourse }],
      },
      select: { id: true, name: true, category: true },
    });

    const student = await prisma.student.create({
      data: {
        fullName: body.fullName.trim(),
        email: body.email.trim().toLowerCase(),
        phone: body.phone.trim(),
        guardianName: body.guardianName.trim(),
        guardianPhone: body.guardianPhone.trim(),
        guardianEmail:
          typeof body.guardianEmail === "string"
            ? body.guardianEmail.trim() || null
            : null,
        course: matchedCourse ? matchedCourse.name : rawCourse,
        lecturerGender,
        notes:
          typeof body.notes === "string"
            ? body.notes.trim() || null
            : null,
      },
    });

    if (matchedCourse?.category) {
      await assignCategoryMatricNumber(student.id, matchedCourse.category);
      const registration = await prisma.categoryRegistration.findUnique({
        where: {
          studentId_category: {
            studentId: student.id,
            category: matchedCourse.category,
          },
        },
      });
      if (registration) {
        await prisma.subjectEnrollment.createMany({
          data: [
            {
              categoryRegistrationId: registration.id,
              courseId: matchedCourse.id,
            },
          ],
          skipDuplicates: true,
        });
      }
    }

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

// PATCH: Update student information, fees, or status
export async function PATCH(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Unauthorized. Admin access required." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const { id } = body;

    if (typeof id !== "string" || !id.trim()) {
      return NextResponse.json(
        { error: "A valid student ID is required." },
        { status: 400 }
      );
    }

    const data: Prisma.StudentUpdateInput = {};

    // Update student status
    if ("status" in body) {
      if (
        !studentStatuses.includes(
          body.status as (typeof studentStatuses)[number]
        )
      ) {
        return NextResponse.json(
          { error: "Invalid student status." },
          { status: 400 }
        );
      }

      data.status = body.status as (typeof studentStatuses)[number];
    }

    // Update full name
    if ("fullName" in body) {
      if (
        typeof body.fullName !== "string" ||
        !body.fullName.trim()
      ) {
        return NextResponse.json(
          { error: "Full name cannot be empty." },
          { status: 400 }
        );
      }

      data.fullName = body.fullName.trim();
    }

    // Update email
    if ("email" in body) {
      if (
        typeof body.email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
      ) {
        return NextResponse.json(
          { error: "Enter a valid student email address." },
          { status: 400 }
        );
      }

      data.email = body.email.trim().toLowerCase();
    }

    // Update phone
    if ("phone" in body) {
      if (
        typeof body.phone !== "string" ||
        !body.phone.trim()
      ) {
        return NextResponse.json(
          { error: "Student phone cannot be empty." },
          { status: 400 }
        );
      }

      data.phone = body.phone.trim();
    }

    // Update guardian details
    if ("guardianName" in body) {
      if (
        typeof body.guardianName !== "string" ||
        !body.guardianName.trim()
      ) {
        return NextResponse.json(
          { error: "Guardian name cannot be empty." },
          { status: 400 }
        );
      }

      data.guardianName = body.guardianName.trim();
    }

    if ("guardianPhone" in body) {
      if (
        typeof body.guardianPhone !== "string" ||
        !body.guardianPhone.trim()
      ) {
        return NextResponse.json(
          { error: "Guardian phone cannot be empty." },
          { status: 400 }
        );
      }

      data.guardianPhone = body.guardianPhone.trim();
    }

    if ("guardianEmail" in body) {
      if (
        body.guardianEmail !== null &&
        typeof body.guardianEmail !== "string"
      ) {
        return NextResponse.json(
          { error: "Invalid guardian email." },
          { status: 400 }
        );
      }

      data.guardianEmail =
        typeof body.guardianEmail === "string"
          ? body.guardianEmail.trim() || null
          : null;
    }

    // Update legacy course field
    if ("course" in body) {
      if (
        typeof body.course !== "string" ||
        !body.course.trim()
      ) {
        return NextResponse.json(
          { error: "Course cannot be empty." },
          { status: 400 }
        );
      }

      data.course = body.course.trim();
    }

    // Update lecturer preference
    if ("lecturerGender" in body) {
      const lecturerGender = normalizeGender(body.lecturerGender);

      if (!lecturerGender) {
        return NextResponse.json(
          { error: "Invalid lecturer preference." },
          { status: 400 }
        );
      }

      data.lecturerGender = lecturerGender;
    }

    // Update fee status
    if ("feeStatus" in body) {
      const feeStatus = normalizeFeeStatus(body.feeStatus);

      if (!feeStatus) {
        return NextResponse.json(
          { error: "Invalid fee status." },
          { status: 400 }
        );
      }

      data.feeStatus = feeStatus;
    }

    // Update attendance
    if ("attendance" in body) {
      if (
        typeof body.attendance !== "string" ||
        !body.attendance.trim() ||
        body.attendance.trim().length > 40
      ) {
        return NextResponse.json(
          { error: "Enter a valid attendance value (e.g. 95% or —)." },
          { status: 400 }
        );
      }

      data.attendance = body.attendance.trim();
    }

    // Update notes
    if ("notes" in body) {
      if (
        body.notes !== null &&
        typeof body.notes !== "string"
      ) {
        return NextResponse.json(
          { error: "Invalid notes value." },
          { status: 400 }
        );
      }

      data.notes =
        typeof body.notes === "string"
          ? body.notes.trim() || null
          : null;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: "No valid student information was provided." },
        { status: 400 }
      );
    }

    const student = await prisma.student.update({
      where: { id },
      data,
    });

    return NextResponse.json(student);
  } catch (error) {
    console.error("Update student error:", error);

    return NextResponse.json(
      {
        error:
          "Could not update student. Check that the student exists and the email is not already in use.",
      },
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

    if (typeof id !== "string" || !id.trim()) {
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
