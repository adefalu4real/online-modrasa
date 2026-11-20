import { Card, PageHead, Pill } from "@/components/dashboard/ui";
import { courses, initialStudents } from "@/components/dashboard/data";

export const metadata = { title: "Courses · Online Madrasah" };

export default function CoursesPage() {
  return (
    <>
      <PageHead title="Courses" sub="Capacity and progress for each programme" />
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
        {courses.map((c) => {
          const n = Math.min(initialStudents.filter((s) => s.course === c.id).length * 3 + 4, c.cap);
          return (
            <Card key={c.id}>
              <div className="flex items-center justify-between gap-2"><h3 className="font-serif text-base font-semibold">{c.name}</h3><Pill value={c.level} /></div>
              <p className="text-sm text-[#5d6a66] dark:text-[#93a39e]">{c.tutor}</p>
              <div className="my-2.5 h-1.5 overflow-hidden rounded bg-[#eaf1ee] dark:bg-[#1b2d2b]" role="img" aria-label={`${n} of ${c.cap} seats filled`}>
                <div className="h-full bg-[#b8892b]" style={{ width: `${(n / c.cap) * 100}%` }} />
              </div>
              <div className="flex justify-between text-sm text-[#5d6a66] dark:text-[#93a39e]"><span>{n} of {c.cap} seats filled</span><span>Syllabus {c.taught}% taught</span></div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
