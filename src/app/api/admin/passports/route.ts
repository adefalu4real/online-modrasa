
import { NextResponse, connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth/admin";
import { createAdminClient } from "@/lib/supabase/admin";

const BUCKET = "student-passports";

export async function GET() {
  try {
    // Wait for an incoming request before accessing cookies.
    await connection();

    // Only administrators can access this endpoint.
    if (!(await isAdmin())) {
      return NextResponse.json(
        { error: "Unauthorized access." },
        { status: 403 }
      );
    }

    const students = await prisma.student.findMany({
      where: {
        passportPath: {
          not: null,
        },
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        course: true,
        matricNumber: true,
        passportPath: true,
        passportStatus: true,
        passportReviewNote: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    const supabaseAdmin = createAdminClient();

    const submissions = await Promise.all(
      students.map(async (student) => {
        if (!student.passportPath) {
          return null;
        }

        const { data, error } = await supabaseAdmin.storage
          .from(BUCKET)
          .createSignedUrl(student.passportPath, 600);

        if (error) {
          console.error(
            `Could not generate passport preview for student ${student.id}:`,
            error.message
          );
        }

        return {
          id: student.id,
          fullName: student.fullName,
          email: student.email,
          phone: student.phone,
          course: student.course,
          matricNumber: student.matricNumber,
          passportStatus: student.passportStatus,
          passportReviewNote: student.passportReviewNote,
          createdAt: student.createdAt,
          updatedAt: student.updatedAt,
          passportUrl: error ? null : data.signedUrl,
        };
      })
    );

    return NextResponse.json({
      submissions: submissions.filter(Boolean),
    });
  } catch (error) {
    console.error("Admin passport retrieval error:", error);

    return NextResponse.json(
      { error: "Could not retrieve passport submissions." },
      { status: 500 }
    );
  }
}
