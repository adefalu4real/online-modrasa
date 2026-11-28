
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const BUCKET = "student-passports";
const MAX_FILE_SIZE = 2 * 1024 * 1024;

const allowedTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user || !user.email) {
      return NextResponse.json(
        { error: "Please sign in before uploading your passport." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("passport");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select a passport photograph." },
        { status: 400 }
      );
    }

    if (!allowedTypes[file.type]) {
      return NextResponse.json(
        { error: "Only JPG, PNG, and WebP images are allowed." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "The image must be smaller than or equal to 2 MB." },
        { status: 400 }
      );
    }

    const student = await prisma.student.findFirst({
      where: {
        OR: [
          { authUserId: user.id },
          { email: user.email.toLowerCase() },
        ],
      },
    });

    if (!student) {
      return NextResponse.json(
        { error: "Student record not found." },
        { status: 404 }
      );
    }

    const extension = allowedTypes[file.type];
    const filePath = `${user.id}/${randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Passport upload error:", uploadError);

      return NextResponse.json(
        { error: "Could not upload your photograph. Please try again." },
        { status: 500 }
      );
    }

    try {
      await prisma.student.update({
        where: { id: student.id },
        data: {
          authUserId: user.id,
          passportPath: filePath,
          passportStatus: "PENDING",
          passportReviewNote: null,
          passportReviewedAt: null,
        },
      });
    } catch (databaseError) {
      await supabase.storage.from(BUCKET).remove([filePath]);
      throw databaseError;
    }

    return NextResponse.json({
      message: "Passport photograph submitted successfully.",
      status: "PENDING",
    });
  } catch (error) {
    console.error("Passport API error:", error);

    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
