import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { assignCategoryMatricNumber } from "@/lib/matric-number";
import { CourseCategory } from "@/generated/prisma/client";

const validCategories = Object.values(CourseCategory);

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user || !user.email) {
      return NextResponse.json(
        { error: "Please sign in to enrol in subjects." },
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
        { error: "Student record not found." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const category = body.category;
    const subjectIds = body.subjectIds;

    if (
      typeof category !== "string" ||
      !validCategories.includes(category as CourseCategory)
    ) {
      return NextResponse.json(
        { error: "Please select a valid category." },
        { status: 400 }
      );
    }

    const selectedCategory = category as CourseCategory;

    if (
      !Array.isArray(subjectIds) ||
      subjectIds.length === 0 ||
      !subjectIds.every((id): id is string => typeof id === "string")
    ) {
      return NextResponse.json(
        { error: "Please select at least one subject." },
        { status: 400 }
      );
    }

    const validCourses = await prisma.course.findMany({
      where: {
        id: { in: subjectIds },
        category: selectedCategory,
        status: "ACTIVE",
      },
      select: { id: true, name: true },
    });

    if (
      validCourses.length !== subjectIds.length ||
      new Set(subjectIds).size !== subjectIds.length
    ) {
      return NextResponse.json(
        { error: "One or more selected subjects are unavailable." },
        { status: 400 }
      );
    }

    const matricNumber = await assignCategoryMatricNumber(
      student.id,
      selectedCategory
    );

    const registration = await prisma.categoryRegistration.findUnique({
      where: {
        studentId_category: {
          studentId: student.id,
          category: selectedCategory,
        },
      },
    });

    if (!registration) {
      throw new Error("Category registration could not be created.");
    }

    await prisma.subjectEnrollment.createMany({
      data: validCourses.map((course) => ({
        categoryRegistrationId: registration.id,
        courseId: course.id,
      })),
      skipDuplicates: true,
    });

    return NextResponse.json({
      message: "Subjects added to your enrolment successfully.",
      matricNumber,
    });
  } catch (error) {
    console.error("Student enrolment error:", error);
    return NextResponse.json(
      { error: "Unable to add subjects right now." },
      { status: 500 }
    );
  }
}
