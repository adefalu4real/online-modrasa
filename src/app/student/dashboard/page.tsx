
import Image from "next/image";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { prisma } from "@/lib/prisma";
import {
  assignCategoryMatricNumber,
  assignMatricNumber,
} from "@/lib/matric-number";
import { CourseCategory } from "@/generated/prisma/client";

import PassportUpload from "@/components/student/passportUpload";
import StudentSidebar from "@/components/student/studentSidebar";
import StudentIdCard from "@/components/student/studendtIdPdf";

const validCategories = Object.values(CourseCategory);

const categoryLabels: Record<CourseCategory, string> = {
  ARABIC_LANGUAGE: "Arabic Language",
  QURAN_STUDIES: "Quran Studies",
  ISLAMIC_STUDIES: "Islamic Studies",
};

function isCourseCategory(value: unknown): value is CourseCategory {
  return (
    typeof value === "string" &&
    validCategories.includes(value as CourseCategory)
  );
}

export default async function StudentDashboard() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    redirect("/signin");
  }

  const metadata = user.user_metadata ?? {};

  const fullName = metadata.fullName;
  const phone = metadata.phone;
  const guardianName = metadata.guardianName;
  const guardianPhone = metadata.guardianPhone;
  const course = metadata.course;
  const courseId = metadata.courseId;
  const lecturerGender = metadata.lecturerGender;
  const notes = metadata.notes;

  let student = await prisma.student.findFirst({
    where: {
      OR: [
        { authUserId: user.id },
        { email: user.email.toLowerCase() },
      ],
    },
  });

  // Recover or create a student record if one does not exist.
  if (!student) {
    if (
      typeof fullName !== "string" ||
      typeof phone !== "string" ||
      typeof guardianName !== "string" ||
      typeof guardianPhone !== "string"
    ) {
      return (
        <main className="p-8">
          <h1 className="text-xl font-bold">
            Registration information incomplete
          </h1>
          <p>Please contact the administrator.</p>
        </main>
      );
    }

    let selectedCourse = null;

    const isValidCourseId =
      typeof courseId === "string" &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        courseId
      );

    if (isValidCourseId) {
      selectedCourse = await prisma.course.findUnique({
        where: { id: courseId },
      });
    } else if (typeof course === "string" && course.trim()) {
      selectedCourse = await prisma.course.findFirst({
        where: { name: course },
      });
    }

    if (!selectedCourse || selectedCourse.status !== "ACTIVE") {
      return (
        <main className="flex min-h-screen items-center justify-center bg-[#f7f8f2] px-5">
          <div className="w-full max-w-lg rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#a78642]">
              NOORUL ILM ONLINE MADRASAH
            </p>

            <h1 className="mt-4 text-2xl font-bold text-[#173e31]">
              Course unavailable
            </h1>

            <p className="mt-3 leading-7 text-gray-600">
              The course selected during your registration is no longer
              available for new enrolments. Please contact the Madrasah
              administrator for assistance.
            </p>
          </div>
        </main>
      );
    }

    const gender =
      lecturerGender === "male"
        ? "MALE"
        : lecturerGender === "female"
          ? "FEMALE"
          : "NO_PREFERENCE";

    student = await prisma.student.upsert({
      where: {
        email: user.email.toLowerCase(),
      },
      update: {
        authUserId: user.id,
      },
      create: {
        authUserId: user.id,
        fullName,
        email: user.email.toLowerCase(),
        phone,
        guardianName,
        guardianPhone,
        course: selectedCourse.name,
        lecturerGender: gender,
        notes: typeof notes === "string" ? notes : null,
      },
    });
  }

  // Load this student's category registrations and enrolled subjects.
  let categoryRegistrations = await prisma.categoryRegistration.findMany({
    where: {
      studentId: student.id,
    },
    include: {
      enrollments: {
        include: {
          course: {
            select: {
              id: true,
              name: true,
              slug: true,
              level: true,
              tutor: true,
              status: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  /*
   * Compatibility and recovery:
   * Older students may have a Student record but no category registration.
   * We try to create one from the new registration metadata first.
   * If that is unavailable, we use their existing course record.
   */
  if (categoryRegistrations.length === 0) {
    let recoveryCategory: CourseCategory | null = null;
    let recoverySubjectIds: string[] = [];

    if (isCourseCategory(metadata.category)) {
      recoveryCategory = metadata.category;

      if (
        Array.isArray(metadata.subjectIds) &&
        metadata.subjectIds.every(
          (id: unknown) => typeof id === "string"
        )
      ) {
        recoverySubjectIds = metadata.subjectIds;
      }
    }

    // Fallback for students registered under the previous single-course system.
    if (!recoveryCategory) {
      const oldCourse = await prisma.course.findFirst({
        where: {
          OR: [
            { name: student.course },
            { slug: student.course },
          
          ],
        },
      });

      if (oldCourse?.category) {
        recoveryCategory = oldCourse.category;
        recoverySubjectIds = [oldCourse.id];
      }
    }

    if (recoveryCategory) {
      if (recoverySubjectIds.length === 0) {
        const oldCourse = await prisma.course.findFirst({
          where: {
            OR: [
              { name: student.course },
              { slug: student.course },
            ],
            category: recoveryCategory,
            status: "ACTIVE",
          },
        });

        if (oldCourse) {
          recoverySubjectIds = [oldCourse.id];
        }
      }

      const recoveryCourses = await prisma.course.findMany({
        where: {
          id: { in: recoverySubjectIds },
          category: recoveryCategory,
          status: "ACTIVE",
        },
        select: {
          id: true,
        },
      });

      if (
        recoverySubjectIds.length > 0 &&
        recoveryCourses.length === recoverySubjectIds.length &&
        new Set(recoverySubjectIds).size === recoverySubjectIds.length
      ) {
        const matricNumber = await assignCategoryMatricNumber(
          student.id,
          recoveryCategory
        );

        const registration =
          await prisma.categoryRegistration.findUnique({
            where: {
              studentId_category: {
                studentId: student.id,
                category: recoveryCategory,
              },
            },
          });

        if (registration) {
          await prisma.subjectEnrollment.createMany({
            data: recoverySubjectIds.map((id) => ({
              categoryRegistrationId: registration.id,
              courseId: id,
            })),
            skipDuplicates: true,
          });
        }

        console.log(
          "Student category registration recovered:",
          matricNumber
        );
      }
    }
  }

  // Fetch registrations again after any recovery.
  categoryRegistrations = await prisma.categoryRegistration.findMany({
    where: {
      studentId: student.id,
    },
    include: {
      enrollments: {
        include: {
          course: {
            select: {
              id: true,
              name: true,
              slug: true,
              level: true,
              tutor: true,
              status: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  // Legacy fallback for students who do not yet have a category registration.
  const legacyMatricNumber =
    categoryRegistrations.length === 0
      ? student.matricNumber ??
        (await assignMatricNumber(student.id, student.course))
      : student.matricNumber;

  // The first category registration is used for the current ID card.
  const primaryRegistration = categoryRegistrations[0] ?? null;

  const matricNumber =
    primaryRegistration?.matricNumber ??
    legacyMatricNumber ??
    "Not assigned";

  const primarySubjects =
    primaryRegistration?.enrollments ?? [];

  const allSubjects = categoryRegistrations.flatMap(
    (registration) =>
      registration.enrollments.map((enrollment) => ({
        ...enrollment,
        category: registration.category,
        matricNumber: registration.matricNumber,
      }))
  );

  const primarySubjectNames =
    primarySubjects.length > 0
      ? primarySubjects.map((item) => item.course.name).join(", ")
      : student.course;

  const primaryCategoryLabel = primaryRegistration
    ? categoryLabels[primaryRegistration.category]
    : "Not assigned";

  // Generate a temporary secure URL for the approved passport photograph.
  let passportUrl: string | null = null;

  if (
    student.passportStatus === "APPROVED" &&
    student.passportPath
  ) {
    try {
      const adminClient = createAdminClient();

      const { data, error } = await adminClient.storage
        .from("student-passports")
        .createSignedUrl(student.passportPath, 600);

      if (error) {
        console.error("Student passport URL error:", error);
      } else {
        passportUrl = data.signedUrl;
      }
    } catch (error) {
      console.error("Could not retrieve student passport:", error);
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f8f2] md:pl-64">
      <StudentSidebar />

      <main className="mx-auto max-w-7xl p-5 sm:p-8 lg:p-10">
        {/* Dashboard Header */}
        <section id="overview" className="mb-10">
          <div className="mb-6 flex items-center gap-4">
            <Image
              src="/images/noorul-ilm-logo.png"
              alt="Noorul Ilm Online Madrasah logo"
              width={64}
              height={64}
              className="h-14 w-14 rounded-full object-contain"
              priority
            />

            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-[#173e31]">
                Noorul Ilm
              </p>
              <p className="text-xs text-[#a78642]">
                Online Madrasah
              </p>
            </div>
          </div>

          <p className="text-sm font-semibold uppercase tracking-wider text-[#a78642]">
            STUDENT DASHBOARD
          </p>

          <h1 className="mt-3 text-2xl font-bold text-[#173e31] sm:text-3xl">
            Assalamu Alaikum, {student.fullName}
          </h1>

          <p className="mt-2 text-gray-600">
            Welcome to your student dashboard. Continue your journey
            of learning and growing in Islamic knowledge.
          </p>
        </section>

        {/* Summary Cards */}
        <section className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Matric Number
            </p>

            <h2 className="mt-3 break-all text-lg font-bold text-[#173e31]">
              {matricNumber}
            </h2>

            <p className="mt-2 text-xs text-gray-500">
              Category-specific student identification
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              My Category
            </p>

            <h2 className="mt-3 text-lg font-bold text-[#173e31]">
              {primaryCategoryLabel}
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {categoryRegistrations.length} registered{" "}
              {categoryRegistrations.length === 1
                ? "category"
                : "categories"}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Account Status
            </p>

            <h2 className="mt-3 text-xl font-bold capitalize text-[#173e31]">
              {student.status.toLowerCase()}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Fee Status
            </p>

            <h2 className="mt-3 text-xl font-bold capitalize text-[#173e31]">
              {student.feeStatus.toLowerCase()}
            </h2>
          </div>
        </section>

        {/* Registered Categories and Subjects */}
        <section id="courses" className="mb-10 scroll-mt-8">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-[#173e31]">
              My Courses
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your registered categories and selected subjects.
            </p>
          </div>

          {categoryRegistrations.length > 0 ? (
            <div className="space-y-5">
              {categoryRegistrations.map((registration) => (
                <div
                  key={registration.id}
                  className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <span className="rounded-full bg-[#edf4ef] px-3 py-1 text-xs font-semibold text-[#28734f]">
                        {categoryLabels[registration.category]}
                      </span>

                      <h3 className="mt-4 text-lg font-bold text-[#173e31]">
                        {categoryLabels[registration.category]}
                      </h3>

                      <p className="mt-2 break-all text-sm text-gray-500">
                        Matric Number:{" "}
                        <span className="font-semibold text-[#173e31]">
                          {registration.matricNumber}
                        </span>
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#f7f8f2] px-5 py-4">
                      <p className="text-xs text-gray-500">
                        Registered Subjects
                      </p>

                      <p className="mt-1 font-semibold text-[#173e31]">
                        {registration.enrollments.length}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-3">
                    {registration.enrollments.length > 0 ? (
                      registration.enrollments.map((enrollment) => (
                        <div
                          key={enrollment.id}
                          className="rounded-xl border border-gray-100 p-4"
                        >
                          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                            <div>
                              <h4 className="font-semibold text-[#173e31]">
                                {enrollment.course.name}
                              </h4>

                              <p className="mt-1 text-sm text-gray-500">
                                Tutor:{" "}
                                {enrollment.course.tutor ??
                                  "To be assigned"}
                              </p>
                            </div>

                            <div className="text-sm text-gray-500">
                              {enrollment.course.level}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                        No subjects have been assigned to this category yet.
                        Please contact the administrator.
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-[#173e31]">
                No category registration found
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Your existing course information is{" "}
                {student.course}. Please contact the administrator
                to complete your category registration.
              </p>
            </div>
          )}
        </section>

        {/* Learning Progress */}
        <section className="mb-10">
          <h2 className="text-xl font-bold text-[#173e31]">
            Learning Progress
          </h2>

          <div className="mt-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h3 className="font-semibold text-[#173e31]">
              Your learning journey
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Your completed lessons and learning progress will appear
              here once lesson tracking is enabled.
            </p>
          </div>
        </section>

        {/* Announcements */}
        <section className="mb-10">
          <h2 className="text-xl font-bold text-[#173e31]">
            Announcements
          </h2>

          <div className="mt-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f7f1df] text-xl">
                📢
              </div>

              <div>
                <h3 className="font-semibold text-[#173e31]">
                  Stay updated
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Important announcements and updates from the
                  Madrasah will appear here.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Passport Photograph */}
        <section id="passport" className="mb-10 scroll-mt-8">
          <h2 className="mb-5 text-xl font-bold text-[#173e31]">
            Passport Verification
          </h2>

          <PassportUpload
            status={student.passportStatus}
            reviewNote={student.passportReviewNote}
          />
        </section>

        {/* Student ID Card */}
        <section id="student-id" className="mb-10 scroll-mt-8">
          <h2 className="text-xl font-bold text-[#173e31]">
            Student ID Card
          </h2>

          <div className="mt-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            {student.passportStatus === "APPROVED" ? (
              <>
                <div className="mb-6 rounded-xl bg-green-50 p-4">
                  <p className="font-semibold text-green-800">
                    Passport approved!
                  </p>

                  <p className="mt-1 text-sm text-green-700">
                    Your passport has been verified. You are now
                    eligible to access your digital student ID card.
                  </p>
                </div>

                {passportUrl ? (
                  <StudentIdCard
                    fullName={student.fullName}
                    matricNumber={matricNumber}
                    course={primarySubjectNames}
                    email={student.email}
                    phone={student.phone}
                    status={student.status}
                    passportUrl={passportUrl}
                  />
                ) : (
                  <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                    Your passport is approved, but the photograph
                    could not be loaded. Please refresh the page or
                    contact the administrator.
                  </p>
                )}

                {categoryRegistrations.length > 1 && (
                  <p className="mt-4 text-xs leading-5 text-gray-500">
                    This ID card displays your first registered
                    category. Your other category registrations have
                    their own matric numbers.
                  </p>
                )}
              </>
            ) : (
              <div className="rounded-xl bg-amber-50 p-4">
                <p className="font-semibold text-amber-800">
                  Student ID Card Locked
                </p>

                <p className="mt-2 text-sm leading-6 text-amber-700">
                  You must submit your passport photograph and receive
                  administrator approval before you can access your
                  student ID card.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Profile */}
        <section id="profile" className="mb-10 scroll-mt-8">
          <h2 className="text-xl font-bold text-[#173e31]">
            My Profile
          </h2>

          <div className="mt-5 grid gap-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">Full Name</p>
              <p className="mt-1 font-semibold text-[#173e31]">
                {student.fullName}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Email Address</p>
              <p className="mt-1 break-all font-semibold text-[#173e31]">
                {student.email}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Phone Number</p>
              <p className="mt-1 font-semibold text-[#173e31]">
                {student.phone}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Guardian Name</p>
              <p className="mt-1 font-semibold text-[#173e31]">
                {student.guardianName}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Guardian Phone</p>
              <p className="mt-1 font-semibold text-[#173e31]">
                {student.guardianPhone}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Registered Categories</p>
              <p className="mt-1 font-semibold text-[#173e31]">
                {categoryRegistrations.length > 0
                  ? categoryRegistrations
                      .map((item) => categoryLabels[item.category])
                      .join(", ")
                  : "Not assigned"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Matric Number</p>
              <p className="mt-1 break-all font-semibold text-[#173e31]">
                {matricNumber}
              </p>
            </div>
          </div>
        </section>

        {/* Settings */}
        <section id="settings" className="mb-10 scroll-mt-8">
          <h2 className="text-xl font-bold text-[#173e31]">
            Settings
          </h2>

          <div className="mt-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-600">
              Account settings and preferences will be available here.
            </p>
          </div>
        </section>

        <footer className="border-t border-gray-200 py-6 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} Noorul Ilm Online Madrasah.
          All rights reserved.
        </footer>
      </main>
    </div>
  );
}
