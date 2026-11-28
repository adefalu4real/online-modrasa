
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth/admin";

export async function POST(request: Request) {
  try {
    // Confirm that the requester is an administrator.
    if (!(await isAdmin())) {
      return NextResponse.json(
        { error: "Unauthorized access." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const { studentId, action, reviewNote } = body;

    if (
      typeof studentId !== "string" ||
      !studentId.trim() ||
      !["APPROVE", "REJECT"].includes(action)
    ) {
      return NextResponse.json(
        { error: "Invalid review information." },
        { status: 400 }
      );
    }

    if (action === "REJECT" && (
      typeof reviewNote !== "string" || !reviewNote.trim()
    )) {
      return NextResponse.json(
        { error: "Please provide a reason for rejection." },
        { status: 400 }
      );
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        passportPath: true,
        passportStatus: true,
      },
    });

    if (!student || !student.passportPath) {
      return NextResponse.json(
        { error: "Student passport submission not found." },
        { status: 404 }
      );
    }

    if (!["PENDING", "REJECTED"].includes(student.passportStatus)) {
      return NextResponse.json(
        { error: "This passport submission has already been reviewed." },
        { status: 409 }
      );
    }

    const updatedStudent = await prisma.student.update({
      where: { id: studentId },
      data: {
        passportStatus:
          action === "APPROVE" ? "APPROVED" : "REJECTED",
        passportReviewNote:
          action === "REJECT" ? reviewNote.trim() : null,
        passportReviewedAt: new Date(),
      },
      select: {
        id: true,
        fullName: true,
        passportStatus: true,
        passportReviewNote: true,
        passportReviewedAt: true,
      },
    });

    return NextResponse.json({
      message:
        action === "APPROVE"
          ? "Passport approved successfully."
          : "Passport rejected successfully.",
      student: updatedStudent,
    });
  } catch (error) {
    console.error("Passport review error:", error);

    return NextResponse.json(
      { error: "Could not update passport verification status." },
      { status: 500 }
    );
  }
}
