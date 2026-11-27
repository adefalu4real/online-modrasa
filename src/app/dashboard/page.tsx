import EnrolmentChart from "@/components/dashboard/EnrolmentChart";
import ScheduleList from "@/components/dashboard/ScheduleList";
import { Card, PageHead, Pill } from "@/components/dashboard/ui";
import { courseName, courses, initialStudents } from "@/components/dashboard/data";
import { CurrentDate } from "@/components/dashboard/CurrentDate";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth/admin";

export const metadata = { title: "Overview · Online Madrasah" };

export default async function Overview() {
  const stats = [
    { label: "Active students", value: 42, note: "+9%" },
    { label: "Live courses", value: courses.length },
    { label: "Tutors teaching", value: new Set(courses.map((c) => c.tutor)).size },
    { label: "Attendance this week", value: "92%" },
  ];
  const due = initialStudents.filter((s) => s.fee !== "paid");
  if (!(await isAdmin())) {
  redirect("/signin");
}
  return (
    <>
      <PageHead title="Assalamu alaikum, Admin" sub={<CurrentDate />} />
      <div className="mb-4 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            {s.note && <em className="float-right text-xs not-italic text-emerald-700 dark:text-emerald-400">{s.note}</em>}
            <b className="block font-serif text-3xl">{s.value}</b>
            <span className="text-sm text-[#5d6a66] dark:text-[#93a39e]">{s.label}</span>
          </Card>
        ))}
      </div>
      <div className="grid gap-3.5 lg:grid-cols-[1.5fr_1fr]">
        <Card title="New enrolments by month"><EnrolmentChart /></Card>
        <Card title="Today's classes"><ScheduleList /></Card>
        <Card title="Fees needing attention" className="lg:col-span-2">
          <ul className="text-sm">
            {due.map((s) => (
              <li key={s.name} className="flex items-center justify-between gap-3 border-b border-[#dfe4e0] py-2.5 last:border-0 dark:border-[#26373a]">
                <span>{s.name} <span className="text-[#5d6a66] dark:text-[#93a39e]">· {courseName(s.course)}</span></span>
                <Pill value={s.fee} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}