import { Suspense } from "react";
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
import { DAY_NAMES, getCategoryLabel } from "@/lib/courses";

import PassportUpload from "@/components/student/passportUpload";
import StudentSidebar from "@/components/student/studentSidebar";
import StudentSettings from "@/components/student/StudentSettings";
import StudentEnrollModal from "@/components/student/StudentEnrollModal";
import StudentIdSection from "@/components/student/StudentIdSection";
import StudentDashboardLoading from "./loading";

const validCategories = Object.values(CourseCategory);

function isCourseCategory(value: unknown): value is CourseCategory {
  return (
    typeof value === "string" &&
    validCategories.includes(value as CourseCategory)
  );
}

async function StudentDashboardContent() {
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
      redirect("/complete-registration");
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
      redirect("/complete-registration?error=invalid_subjects");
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
              duration: true,
              syllabusProgress: true,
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

  // Compatibility and recovery for older student records.
  if (categoryRegistrations.length === 0) {
    let recoveryCategory: CourseCategory | null = null;
    let recoverySubjectIds: string[] = [];

    if (isCourseCategory(metadata.category)) {
      recoveryCategory = metadata.category;

      if (
        Array.isArray(metadata.subjectIds) &&
        metadata.subjectIds.every((id: unknown) => typeof id === "string")
      ) {
        recoverySubjectIds = metadata.subjectIds;
      }
    }

    if (!recoveryCategory) {
      const oldCourse = await prisma.course.findFirst({
        where: {
          OR: [{ name: student.course }, { slug: student.course }],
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
            OR: [{ name: student.course }, { slug: student.course }],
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
        select: { id: true },
      });

      if (
        recoverySubjectIds.length > 0 &&
        recoveryCourses.length === recoverySubjectIds.length &&
        new Set(recoverySubjectIds).size === recoverySubjectIds.length
      ) {
        await assignCategoryMatricNumber(student.id, recoveryCategory);

        const registration = await prisma.categoryRegistration.findUnique({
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
      }
    }
  }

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
              duration: true,
              syllabusProgress: true,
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

  const legacyMatricNumber =
    categoryRegistrations.length === 0
      ? student.matricNumber ??
        (await assignMatricNumber(student.id, student.course))
      : student.matricNumber;

  const primaryRegistration = categoryRegistrations[0] ?? null;

  const matricNumber =
    primaryRegistration?.matricNumber ?? legacyMatricNumber ?? "Not assigned";

  const primarySubjects = primaryRegistration?.enrollments ?? [];

  const allSubjects = categoryRegistrations.flatMap((registration) =>
    registration.enrollments.map((enrollment) => ({
      ...enrollment,
      category: registration.category,
      matricNumber: registration.matricNumber,
    }))
  );

  const enrolledCourseIds = allSubjects.map((item) => item.course.id);
  const registeredCategories = categoryRegistrations.map((r) => r.category);

  const primarySubjectNames =
    primarySubjects.length > 0
      ? primarySubjects.map((item) => item.course.name).join(", ")
      : student.course;

  const primaryCategoryLabel = primaryRegistration
    ? getCategoryLabel(primaryRegistration.category)
    : "Not assigned";

  const idCardOptions =
    categoryRegistrations.length > 0
      ? categoryRegistrations.map((registration) => ({
          id: registration.id,
          categoryLabel: getCategoryLabel(registration.category),
          matricNumber: registration.matricNumber,
          subjectNames:
            registration.enrollments.length > 0
              ? registration.enrollments.map((e) => e.course.name).join(", ")
              : student.course,
        }))
      : [
          {
            id: "legacy",
            categoryLabel: primaryCategoryLabel,
            matricNumber,
            subjectNames: primarySubjectNames,
          },
        ];

  const [activeCourses, schedules, announcements] = await Promise.all([
    prisma.course.findMany({
      where: { status: "ACTIVE" },
      select: {
        id: true,
        name: true,
        category: true,
        level: true,
        duration: true,
      },
      orderBy: { name: "asc" },
    }),
    prisma.classSchedule.findMany({
      where: {
        isActive: true,
        OR: [
          ...(enrolledCourseIds.length > 0
            ? [{ courseId: { in: enrolledCourseIds } }]
            : []),
          { courseId: null },
        ],
      },
      include: {
        course: {
          select: { name: true, tutor: true },
        },
      },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
    }),
    prisma.announcement.findMany({
      where: {
        isPublished: true,
        OR: [
          { category: null },
          ...(registeredCategories.length > 0
            ? [{ category: { in: registeredCategories } }]
            : []),
        ],
      },
      orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
      take: 10,
    }),
  ]);

  // Generate a temporary secure URL for the approved passport photograph.
  let passportUrl: string | null = null;

  if (student.passportStatus === "APPROVED" && student.passportPath) {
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
        <section id="overview" className="mb-10 scroll-mt-8">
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
              <p className="text-xs text-[#a78642]">Online Madrasah</p>
            </div>
          </div>

          <p className="text-sm font-semibold uppercase tracking-wider text-[#a78642]">
            STUDENT DASHBOARD
          </p>

          <h1 className="mt-3 text-2xl font-bold text-[#173e31] sm:text-3xl">
            Assalamu Alaikum, {student.fullName.toLocaleUpperCase()}
          </h1>

          <p className="mt-2 text-gray-600">
            Welcome to your student dashboard. Continue your journey of learning
            and growing in Islamic knowledge.
          </p>
        </section>

        {/* Summary Cards */}
        <section className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Matric Number</p>
            <h2 className="mt-3 break-all text-lg font-bold text-[#173e31]">
              {matricNumber}
            </h2>
            <p className="mt-2 text-xs text-gray-500">
              Category-specific student identification
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">My Category</p>
            <h2 className="mt-3 text-lg font-bold text-[#173e31]">
              {primaryCategoryLabel}
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              {categoryRegistrations.length} registered{" "}
              {categoryRegistrations.length === 1 ? "category" : "categories"}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Account Status</p>
            <h2 className="mt-3 text-xl font-bold capitalize text-[#173e31]">
              {student.status.toLowerCase()}
            </h2>
            <p className="mt-2 text-xs text-gray-500">
              Attendance: {student.attendance}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Fee Status</p>
            <h2 className="mt-3 text-xl font-bold capitalize text-[#173e31]">
              {student.feeStatus.toLowerCase()}
            </h2>
            <p className="mt-2 text-xs text-gray-500">
              {allSubjects.length}{" "}
              {allSubjects.length === 1 ? "subject" : "subjects"} enrolled
            </p>
          </div>
        </section>

        {/* Registered Categories and Subjects */}
        <section id="courses" className="mb-10 scroll-mt-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#173e31]">My Courses</h2>
              <p className="mt-1 text-sm text-gray-500">
                Your registered categories and selected subjects.
              </p>
            </div>

            <StudentEnrollModal
              activeCourses={activeCourses}
              enrolledCourseIds={enrolledCourseIds}
            />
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
                        {getCategoryLabel(registration.category)}
                      </span>

                      <h3 className="mt-4 text-lg font-bold text-[#173e31]">
                        {getCategoryLabel(registration.category)}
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
                                {enrollment.course.tutor ?? "To be assigned"}
                              </p>
                            </div>

                            <div className="text-sm text-gray-500">
                              {enrollment.course.level}
                              {enrollment.course.duration
                                ? ` · ${enrollment.course.duration}`
                                : ""}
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
                Your existing course information is {student.course}. Use the
                &ldquo;Add Category or Subjects&rdquo; button above to complete
                your category registration.
              </p>
            </div>
          )}
        </section>

        {/* Class Schedule */}
        <section id="schedule" className="mb-10 scroll-mt-8">
          <h2 className="text-xl font-bold text-[#173e31]">Class Schedule</h2>
          <p className="mt-1 text-sm text-gray-500">
            Upcoming weekly class sessions for your enrolled subjects.
          </p>

          <div className="mt-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            {schedules.length === 0 ? (
              <p className="text-sm text-gray-500">
                No live sessions have been scheduled for your subjects yet. Check
                back soon or contact your tutor.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {schedules.map((session) => (
                  <div
                    key={session.id}
                    className="rounded-xl border border-gray-100 bg-[#fafbf9] p-4"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-[#a78642]">
                      {DAY_NAMES[session.dayOfWeek]} · {session.startTime}
                      {session.endTime ? ` – ${session.endTime}` : ""}
                    </p>
                    <h3 className="mt-2 font-semibold text-[#173e31]">
                      {session.title}
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      {session.course?.name ? `${session.course.name} · ` : ""}
                      Tutor:{" "}
                      {session.tutor ??
                        session.course?.tutor ??
                        "To be assigned"}
                    </p>
                    {session.notes && (
                      <p className="mt-2 text-xs text-gray-500">
                        {session.notes}
                      </p>
                    )}
                    {session.meetingLink && (
                      <a
                        href={session.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-block rounded-lg bg-[#173e31] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#245943]"
                      >
                        Join Classroom →
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Learning Progress */}
        <section id="progress" className="mb-10 scroll-mt-8">
          <h2 className="text-xl font-bold text-[#173e31]">
            Learning Progress
          </h2>

          <div className="mt-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
              <div>
                <h3 className="font-semibold text-[#173e31]">
                  Syllabus &amp; Attendance Summary
                </h3>
                <p className="text-xs text-gray-500">
                  Progress across your currently enrolled subjects.
                </p>
              </div>
              <span className="rounded-full bg-[#edf4ef] px-3.5 py-1.5 text-xs font-semibold text-[#173e31]">
                Overall Attendance: {student.attendance}
              </span>
            </div>

            {allSubjects.length === 0 ? (
              <p className="text-sm text-gray-500">
                Enrol in a subject to view your syllabus progress here.
              </p>
            ) : (
              <div className="space-y-4">
                {allSubjects.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-gray-100 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <div>
                        <span className="font-semibold text-[#173e31]">
                          {item.course.name}
                        </span>
                        <span className="ml-2 text-xs text-gray-400">
                          ({getCategoryLabel(item.category)})
                        </span>
                      </div>
                      <span className="font-bold text-[#a78642]">
                        {item.course.syllabusProgress}% completed
                      </span>
                    </div>

                    <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[#edf4ef]">
                      <div
                        className="h-full rounded-full bg-[#173e31]"
                        style={{ width: `${item.course.syllabusProgress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Announcements */}
        <section id="announcements" className="mb-10 scroll-mt-8">
          <h2 className="text-xl font-bold text-[#173e31]">Announcements</h2>

          <div className="mt-5 space-y-4">
            {announcements.length === 0 ? (
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f7f1df] text-xl">
                    📢
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#173e31]">
                      No new announcements
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Important notices and updates from the Madrasah will
                      appear here.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              announcements.map((notice) => (
                <article
                  key={notice.id}
                  className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {notice.pinned && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                          Pinned
                        </span>
                      )}
                      <span className="rounded-full bg-[#edf4ef] px-2.5 py-0.5 text-xs font-semibold text-[#173e31]">
                        {notice.category
                          ? getCategoryLabel(notice.category)
                          : "General Notice"}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400">
                      {new Date(notice.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="mt-3 font-semibold text-[#173e31]">
                    {notice.title}
                  </h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                    {notice.body}
                  </p>
                </article>
              ))
            )}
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
          <h2 className="text-xl font-bold text-[#173e31]">Student ID Card</h2>

          <div className="mt-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            {student.passportStatus === "APPROVED" ? (
              <>
                <div className="mb-6 rounded-xl bg-green-50 p-4">
                  <p className="font-semibold text-green-800">
                    Passport approved!
                  </p>
                  <p className="mt-1 text-sm text-green-700">
                    Your passport has been verified. You are now eligible to
                    access your digital student ID card.
                  </p>
                </div>

                {passportUrl ? (
                  <StudentIdSection
                    fullName={student.fullName}
                    email={student.email}
                    phone={student.phone}
                    status={student.status}
                    passportUrl={passportUrl}
                    options={idCardOptions}
                  />
                ) : (
                  <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                    Your passport is approved, but the photograph could not be
                    loaded. Please refresh the page or contact the
                    administrator.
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
                  administrator approval before you can access your student ID
                  card.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Profile */}
        <section id="profile" className="mb-10 scroll-mt-8">
          <h2 className="text-xl font-bold text-[#173e31]">My Profile</h2>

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
              <p className="text-sm text-gray-500">Lecturer Preference</p>
              <p className="mt-1 font-semibold capitalize text-[#173e31]">
                {student.lecturerGender.toLowerCase().replace("_", " ")}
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
              <p className="text-sm text-gray-500">Guardian Email</p>
              <p className="mt-1 break-all font-semibold text-[#173e31]">
                {student.guardianEmail || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Registered Categories</p>
              <p className="mt-1 font-semibold text-[#173e31]">
                {categoryRegistrations.length > 0
                  ? categoryRegistrations
                      .map((item) => getCategoryLabel(item.category))
                      .join(", ")
                  : "Not assigned"}
              </p>
            </div>
          </div>
        </section>

        {/* Settings */}
        <section id="settings" className="mb-10 scroll-mt-8">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-[#173e31]">Settings</h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage your contact details, guardian information, and password.
            </p>
          </div>

          <StudentSettings
            initialPhone={student.phone}
            initialGuardianName={student.guardianName}
            initialGuardianPhone={student.guardianPhone}
            initialGuardianEmail={student.guardianEmail ?? ""}
            initialLecturerGender={student.lecturerGender}
            initialNotes={student.notes ?? ""}
          />
        </section>

        <footer className="border-t border-gray-200 py-6 text-center text-xs text-gray-500">
          © 2026 Noorul Ilm Online Madrasah. All rights reserved.
        </footer>
      </main>
    </div>
  );
}

export default function StudentDashboard() {
  return (
    <Suspense fallback={<StudentDashboardLoading />}>
      <StudentDashboardContent />
    </Suspense>
  );
}
