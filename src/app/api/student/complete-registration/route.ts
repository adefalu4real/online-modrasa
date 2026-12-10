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
        { error: "Please sign in to complete your registration." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const fullName = String(body.fullName ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const guardianName = String(body.guardianName ?? "").trim();
    const guardianPhone = String(body.guardianPhone ?? "").trim();
    const category = body.category;
    const subjectIds = body.subjectIds;
    const lecturerGender = body.lecturerGender;
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";

    if (!fullName || !phone || !guardianName || !guardianPhone) {
      return NextResponse.json(
        { error: "Please fill in all required student and guardian fields." },
        { status: 400 }
      );
    }

    if (
      typeof category !== "string" ||
      !validCategories.includes(category as CourseCategory)
    ) {
      return NextResponse.json(
        { error: "Please select a valid learning category." },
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
        { error: "Please select at least one active subject." },
        { status: 400 }
      );
    }

    const selectedCourses = await prisma.course.findMany({
      where: {
        id: { in: subjectIds },
        category: selectedCategory,
        status: "ACTIVE",
      },
      select: { id: true, name: true },
    });

    if (
      selectedCourses.length !== subjectIds.length ||
      new Set(subjectIds).size !== subjectIds.length
    ) {
      return NextResponse.json(
        { error: "One or more selected subjects are invalid or inactive." },
        { status: 400 }
      );
    }

    const orderedCourses = subjectIds.map(
      (id) => selectedCourses.find((course) => course.id === id)!
    );

    const gender =
      lecturerGender === "male"
        ? "MALE"
        : lecturerGender === "female"
          ? "FEMALE"
          : "NO_PREFERENCE";

    const student = await prisma.student.upsert({
      where: { email: user.email.toLowerCase() },
      update: {
        authUserId: user.id,
        fullName,
        phone,
        guardianName,
        guardianPhone,
        course: orderedCourses[0].name,
        lecturerGender: gender,
        notes: notes || null,
      },
      create: {
        authUserId: user.id,
        fullName,
        email: user.email.toLowerCase(),
        phone,
        guardianName,
        guardianPhone,
        course: orderedCourses[0].name,
        lecturerGender: gender,
        notes: notes || null,
      },
    });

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
      throw new Error("Could not create category registration.");
    }

    await prisma.subjectEnrollment.createMany({
      data: orderedCourses.map((course) => ({
        categoryRegistrationId: registration.id,
        courseId: course.id,
      })),
      skipDuplicates: true,
    });

    return NextResponse.json({
      message: "Registration completed successfully.",
      matricNumber,
    });
  } catch (error) {
    console.error("Complete registration error:", error);
    return NextResponse.json(
      { error: "Unable to complete registration. Please try again." },
      { status: 500 }
    );
  }
}
