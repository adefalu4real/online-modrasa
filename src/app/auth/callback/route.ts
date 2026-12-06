
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { assignCategoryMatricNumber } from "@/lib/matric-number";
import { CourseCategory } from "@/generated/prisma/client";

const validCategories = Object.values(CourseCategory);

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

  const { error } = await supabase.auth.exchangeCodeForSession(code);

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
  const category = metadata.category;
  const subjectIds = metadata.subjectIds;
  const lecturerGender = metadata.lecturerGender;
  const notes = metadata.notes;

  // Validate the basic registration information.
  if (
    typeof fullName !== "string" ||
    typeof phone !== "string" ||
    typeof guardianName !== "string" ||
    typeof guardianPhone !== "string"
  ) {
    return NextResponse.redirect(
      `${origin}/complete-registration`
    );
  }

  // Validate the selected category.
  if (
    typeof category !== "string" ||
    !validCategories.includes(category as CourseCategory)
  ) {
    return NextResponse.redirect(
      `${origin}/complete-registration?error=invalid_category`
    );
  }

  const selectedCategory = category as CourseCategory;

  // Validate the selected subject IDs.
  if (
    !Array.isArray(subjectIds) ||
    subjectIds.length === 0 ||
    !subjectIds.every((id): id is string => typeof id === "string")
  ) {
    return NextResponse.redirect(
      `${origin}/complete-registration?error=no_subjects`
    );
  }

  const gender =
    lecturerGender === "male"
      ? "MALE"
      : lecturerGender === "female"
        ? "FEMALE"
        : "NO_PREFERENCE";

  try {
    // Confirm that every selected subject is active
    // and belongs to the selected category.
    const selectedCourses = await prisma.course.findMany({
      where: {
        id: { in: subjectIds },
        category: selectedCategory,
        status: "ACTIVE",
      },
      select: {
        id: true,
        name: true,
      },
    });

    // Reject invalid, inactive, or mismatched subjects.
    if (
      selectedCourses.length !== subjectIds.length ||
      new Set(subjectIds).size !== subjectIds.length
    ) {
      return NextResponse.redirect(
        `${origin}/complete-registration?error=invalid_subjects`
      );
    }

    // Preserve the order in which the student selected subjects.
    const orderedCourses = subjectIds.map((id) =>
      selectedCourses.find((course) => course.id === id)!
    );

    const primaryCourse = orderedCourses[0];

    // Create or update the student record.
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
        course: primaryCourse.name,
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
        course: primaryCourse.name,
        lecturerGender: gender,
        notes: typeof notes === "string" ? notes : null,
      },
    });

    // Generate or retrieve this student's category matric number.
    const matricNumber = await assignCategoryMatricNumber(
      student.id,
      selectedCategory
    );

    // Retrieve the category registration.
    const categoryRegistration =
      await prisma.categoryRegistration.findUnique({
        where: {
          studentId_category: {
            studentId: student.id,
            category: selectedCategory,
          },
        },
      });

    if (!categoryRegistration) {
      throw new Error("Category registration could not be created.");
    }

    // Save all selected subjects under this category.
    await prisma.subjectEnrollment.createMany({
      data: orderedCourses.map((course) => ({
        categoryRegistrationId: categoryRegistration.id,
        courseId: course.id,
      })),
      skipDuplicates: true,
    });

    console.log("Student registration successful:", {
      studentId: student.id,
      category: selectedCategory,
      matricNumber,
      subjects: orderedCourses.map((course) => course.name),
    });
  } catch (error) {
    console.error("Student registration error:", error);

    return NextResponse.redirect(
      `${origin}/complete-registration?error=registration_failed`
    );
  }

  return NextResponse.redirect(`${origin}${safeNext}`);
}
