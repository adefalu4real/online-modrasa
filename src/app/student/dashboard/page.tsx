
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { prisma } from "@/lib/prisma";
import { assignMatricNumber } from "@/lib/matric-number";

import PassportUpload from "@/components/student/passportUpload";
import StudentSidebar from "@/components/student/studentSidebar";
import StudentIdCard from "@/components/student/studendtIdPdf";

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

    // Verify the course selected during registration.
    // A newly registered student can only be assigned an active course.
    let selectedCourse = null;

    const isValidCourseId =
      typeof courseId === "string" &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        courseId
      );

    if (isValidCourseId) {
      selectedCourse = await prisma.course.findUnique({
        where: {
          id: courseId,
        },
      });
    } else if (typeof course === "string" && course.trim()) {
      // Compatibility for older registrations that saved the course name.
      selectedCourse = await prisma.course.findFirst({
        where: {
          name: course,
        },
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
      // If another request created the record first, preserve its details.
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

  // Automatically assign a matric number if the student does not have one.
  const matricNumber =
    student.matricNumber ??
    (await assignMatricNumber(student.id, student.course));

  student = {
    ...student,
    matricNumber,
  };

  // Retrieve course information from the database.
  // Inactive courses remain visible to students already enrolled in them.
  const courseRecords = await prisma.course.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      level: true,
      tutor: true,
    },
  });

  const enrolledCourse = courseRecords.find(
    (item) =>
      item.id === student.course ||
      item.name === student.course ||
      item.slug === student.course
  );

  const courseDisplayName =
    enrolledCourse?.name ?? student.course;

  const tutorName =
    enrolledCourse?.tutor ?? "To be assigned";

  // Generate a temporary secure URL for the approved passport photograph.
  // This URL expires after 10 minutes.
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
        {/* Overview */}
        <section id="overview" className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#a78642]">
            NOORUL ILM ONLINE MADRASAH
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
            <p className="text-sm text-gray-500">Matric Number</p>

            <h2 className="mt-3 text-xl font-bold text-[#173e31]">
              {student.matricNumber}
            </h2>

            <p className="mt-2 text-xs text-gray-500">
              Permanent student identification
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">My Course</p>

            <h2 className="mt-3 text-lg font-bold text-[#173e31]">
              {courseDisplayName}
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Tutor: {tutorName}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Account Status</p>

            <h2 className="mt-3 text-xl font-bold capitalize text-[#173e31]">
              {student.status.toLowerCase()}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Fee Status</p>

            <h2 className="mt-3 text-xl font-bold capitalize text-[#173e31]">
              {student.feeStatus.toLowerCase()}
            </h2>
          </div>
        </section>

        {/* Courses */}
        <section id="courses" className="mb-10 scroll-mt-8">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-[#173e31]">
              My Courses
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your currently assigned learning programme.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <span className="rounded-full bg-[#edf4ef] px-3 py-1 text-xs font-semibold text-[#28734f]">
                  Enrolled Course
                </span>

                <h3 className="mt-4 text-xl font-bold text-[#173e31]">
                  {courseDisplayName}
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Tutor: {tutorName}
                </p>
              </div>

              <div className="rounded-xl bg-[#f7f8f2] px-5 py-4">
                <p className="text-xs text-gray-500">
                  Course Level
                </p>

                <p className="mt-1 font-semibold text-[#173e31]">
                  {enrolledCourse?.level ?? "To be assigned"}
                </p>
              </div>
            </div>
          </div>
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
                    course={courseDisplayName}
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
              <p className="mt-1 font-semibold text-[#173e31]">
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
              <p className="text-sm text-gray-500">Course</p>
              <p className="mt-1 font-semibold text-[#173e31]">
                {courseDisplayName}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Matric Number</p>
              <p className="mt-1 font-semibold text-[#173e31]">
                {student.matricNumber}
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
