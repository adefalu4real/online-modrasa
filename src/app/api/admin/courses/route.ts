
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth/admin";
import {
  Prisma,
  CourseCategory,
} from "@/generated/prisma/client";

function createSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const validCategories = Object.values(CourseCategory);

function isValidCategory(value: unknown): value is CourseCategory {
  return (
    typeof value === "string" &&
    validCategories.includes(value as CourseCategory)
  );
}

export async function GET() {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const courses = await prisma.course.findMany({
      include: {
        _count: {
          select: {
            subjectEnrollments: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ courses });
  } catch (error) {
    console.error("Fetch courses error:", error);

    return NextResponse.json(
      { error: "Failed to fetch subjects" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const name = String(body.name ?? "").trim();
    const slug = createSlug(name);
    const category = body.category;

    if (!name || !slug) {
      return NextResponse.json(
        { error: "Subject name is required" },
        { status: 400 }
      );
    }

    if (!isValidCategory(category)) {
      return NextResponse.json(
        { error: "Please select a valid subject category" },
        { status: 400 }
      );
    }

    const fee = Number(body.fee ?? 0);
    const capacity = Number(body.capacity ?? 20);
    const syllabusProgress = Number(body.syllabusProgress ?? 0);

    if (!Number.isFinite(fee) || fee < 0) {
      return NextResponse.json(
        { error: "Enter a valid subject fee" },
        { status: 400 }
      );
    }

    if (!Number.isInteger(capacity) || capacity < 1) {
      return NextResponse.json(
        { error: "Capacity must be at least 1" },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(syllabusProgress) ||
      syllabusProgress < 0 ||
      syllabusProgress > 100
    ) {
      return NextResponse.json(
        { error: "Syllabus progress must be between 0 and 100" },
        { status: 400 }
      );
    }

    const course = await prisma.course.create({
      data: {
        name,
        slug,
        category,
        description: body.description?.trim() || null,
        level: String(body.level ?? "All levels"),
        tutor: body.tutor?.trim() || null,
        fee,
        duration: body.duration?.trim() || null,
        capacity,
        syllabusProgress,
        status:
          body.status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
      },
    });

    return NextResponse.json(
      { message: "Subject created successfully", course },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create subject error:", error);

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "A subject with this name already exists" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create subject" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const id = String(body.id ?? "");

    if (!id) {
      return NextResponse.json(
        { error: "Subject ID is required" },
        { status: 400 }
      );
    }

    const data: Prisma.CourseUpdateInput = {};

    if (body.name !== undefined) {
      const name = String(body.name).trim();

      if (!name || !createSlug(name)) {
        return NextResponse.json(
          { error: "Enter a valid subject name" },
          { status: 400 }
        );
      }

      data.name = name;
      data.slug = createSlug(name);
    }

    if (body.category !== undefined) {
      if (!isValidCategory(body.category)) {
        return NextResponse.json(
          { error: "Please select a valid subject category" },
          { status: 400 }
        );
      }

      data.category = body.category;
    }

    if (body.description !== undefined) {
      data.description = body.description?.trim() || null;
    }

    if (body.level !== undefined) {
      data.level = String(body.level);
    }

    if (body.tutor !== undefined) {
      data.tutor = body.tutor?.trim() || null;
    }

    if (body.duration !== undefined) {
      data.duration = body.duration?.trim() || null;
    }

    if (body.fee !== undefined) {
      const fee = Number(body.fee);

      if (!Number.isFinite(fee) || fee < 0) {
        return NextResponse.json(
          { error: "Enter a valid subject fee" },
          { status: 400 }
        );
      }

      data.fee = fee;
    }

    if (body.capacity !== undefined) {
      const capacity = Number(body.capacity);

      if (!Number.isInteger(capacity) || capacity < 1) {
        return NextResponse.json(
          { error: "Capacity must be at least 1" },
          { status: 400 }
        );
      }

      data.capacity = capacity;
    }

    if (body.syllabusProgress !== undefined) {
      const progress = Number(body.syllabusProgress);

      if (
        !Number.isInteger(progress) ||
        progress < 0 ||
        progress > 100
      ) {
        return NextResponse.json(
          { error: "Syllabus progress must be between 0 and 100" },
          { status: 400 }
        );
      }

      data.syllabusProgress = progress;
    }

    if (body.status !== undefined) {
      if (!["ACTIVE", "INACTIVE"].includes(body.status)) {
        return NextResponse.json(
          { error: "Invalid subject status" },
          { status: 400 }
        );
      }

      data.status = body.status;
    }

    const course = await prisma.course.update({
      where: { id },
      data,
    });

    return NextResponse.json({
      message: "Subject updated successfully",
      course,
    });
  } catch (error) {
    console.error("Update subject error:", error);

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "A subject with this name already exists" },
        { status: 409 }
      );
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "Subject not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: "Failed to update subject" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const id = String(body.id ?? "").trim();

    if (!id) {
      return NextResponse.json(
        { error: "Subject ID is required" },
        { status: 400 }
      );
    }

    const enrollmentCount = await prisma.subjectEnrollment.count({
      where: { courseId: id },
    });

    if (enrollmentCount > 0) {
      return NextResponse.json(
        {
          error:
            "This subject has enrolled students. Deactivate it instead of deleting.",
        },
        { status: 409 }
      );
    }

    await prisma.course.delete({ where: { id } });

    return NextResponse.json({ message: "Subject deleted successfully" });
  } catch (error) {
    console.error("Delete subject error:", error);
    return NextResponse.json(
      { error: "Failed to delete subject" },
      { status: 500 }
    );
  }
}
