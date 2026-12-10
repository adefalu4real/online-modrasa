import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import EnrolmentChart from "@/components/dashboard/EnrolmentChart";
import ScheduleList from "@/components/dashboard/ScheduleList";
import { Card, PageHead, Pill } from "@/components/dashboard/ui";
import { CurrentDate } from "@/components/dashboard/CurrentDate";
import { isAdmin } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma";
import { DAY_NAMES } from "@/lib/courses";

export const metadata = { title: "Overview · Online Madrasah" };

async function OverviewContent() {
  await connection();

  if (!(await isAdmin())) {
    redirect("/signin");
  }

  const now = new Date();
  const todayDay = now.getDay();

  const [
    students,
    activeCourses,
    totalCourses,
    pendingPassports,
    unreadInquiries,
    todayClasses,
  ] = await Promise.all([
    prisma.student.findMany({
      select: {
        id: true,
        fullName: true,
        course: true,
        status: true,
        feeStatus: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.course.findMany({
      where: { status: "ACTIVE" },
      select: { id: true, tutor: true },
    }),
    prisma.course.count(),
    prisma.student.count({ where: { passportStatus: "PENDING" } }),
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.classSchedule.findMany({
      where: { dayOfWeek: todayDay, isActive: true },
      include: {
        course: {
          select: { name: true, tutor: true },
        },
      },
      orderBy: { startTime: "asc" },
    }),
  ]);

  const activeStudentsCount = students.filter(
    (s) => s.status === "ACTIVE"
  ).length;
  const trialStudentsCount = students.filter(
    (s) => s.status === "TRIAL"
  ).length;
  const distinctTutors = new Set(
    activeCourses
      .map((c) => c.tutor?.trim())
      .filter((tutor): tutor is string => Boolean(tutor))
  ).size;

  // Last 6 months enrolment counts
  const monthBuckets: { key: string; label: string; value: number }[] = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-US", { month: "short" });
    monthBuckets.push({ key, label, value: 0 });
  }

  for (const student of students) {
    const d = new Date(student.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const bucket = monthBuckets.find((b) => b.key === key);
    if (bucket) {
      bucket.value += 1;
    }
  }

  const dueStudents = students.filter((s) => s.feeStatus !== "PAID");

  const stats = [
    {
      label: "Total students",
      value: students.length,
      note: `${activeStudentsCount} active · ${trialStudentsCount} trial`,
      href: "/dashboard/students",
    },
    {
      label: "Active subjects",
      value: activeCourses.length,
      note: `${totalCourses} total`,
      href: "/dashboard/courses",
    },
    {
      label: "Tutors teaching",
      value: distinctTutors,
      note: "Across active subjects",
      href: "/dashboard/courses",
    },
    {
      label: "Pending passports",
      value: pendingPassports,
      note: pendingPassports > 0 ? "Needs review" : "All reviewed",
      href: "/dashboard/passports",
    },
  ];

  const scheduleRows = todayClasses.map((item) => ({
    id: item.id,
    time: item.startTime,
    title: item.title || item.course?.name || "Scheduled Class",
    tutor: item.tutor ?? item.course?.tutor ?? null,
    meetingLink: item.meetingLink,
  }));

  return (
    <>
      <PageHead
        title="Assalamu alaikum, Admin"
        sub={
          <>
            <CurrentDate /> · {students.length} students on record
          </>
        }
        action={
          unreadInquiries > 0 ? (
            <Link
              href="/dashboard/inquiries"
              className="rounded-lg bg-[#b8892b] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a27722]"
            >
              {unreadInquiries} unread{" "}
              {unreadInquiries === 1 ? "inquiry" : "inquiries"}
            </Link>
          ) : undefined
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="block">
            <Card className="h-full transition hover:border-[#b8892b]">
              <b className="block font-serif text-3xl">{s.value}</b>
              <span className="text-sm font-medium text-[#5d6a66] dark:text-[#93a39e]">
                {s.label}
              </span>
              <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                {s.note}
              </p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-3.5 lg:grid-cols-[1.5fr_1fr]">
        <Card title="New enrolments by month">
          <EnrolmentChart
            data={monthBuckets.map(({ label, value }) => ({ label, value }))}
          />
        </Card>

        <Card title={`Today's classes (${DAY_NAMES[todayDay]})`}>
          <ScheduleList items={scheduleRows} />
        </Card>

        <Card
          title="Fees needing attention"
          className="lg:col-span-2"
        >
          {dueStudents.length === 0 ? (
            <p className="py-4 text-sm text-[#5d6a66] dark:text-[#93a39e]">
              All registered students currently have paid fee status.
            </p>
          ) : (
            <>
              <ul className="text-sm">
                {dueStudents.slice(0, 8).map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between gap-3 border-b border-[#dfe4e0] py-2.5 last:border-0 dark:border-[#26373a]"
                  >
                    <span>
                      {s.fullName}{" "}
                      <span className="text-[#5d6a66] dark:text-[#93a39e]">
                        · {s.course}
                      </span>
                    </span>
                    <Pill value={s.feeStatus.toLowerCase()} />
                  </li>
                ))}
              </ul>
              <div className="mt-3 text-right">
                <Link
                  href="/dashboard/students"
                  className="text-xs font-semibold text-[#b8892b] hover:underline"
                >
                  Manage student fees →
                </Link>
              </div>
            </>
          )}
        </Card>
      </div>
    </>
  );
}

export default function Overview() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-[#dfe4e0] bg-white p-8 text-sm text-[#5d6a66] dark:border-[#26373a] dark:bg-[#152220]">
          Loading dashboard overview...
        </div>
      }
    >
      <OverviewContent />
    </Suspense>
  );
}
