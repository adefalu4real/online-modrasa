"use client";
import { useEffect, useRef, useState } from "react";
import { Card, PageHead, Pill } from "./ui";
import { courseName, courses, initialStudents, type Student } from "./data";
import { Mars, Venus, User } from "lucide-react";

const input = "min-w-0 rounded-md border border-[#dfe4e0] bg-white px-2.5 py-2 dark:border-[#26373a] dark:bg-[#152220]";

type RegisteredStudent = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  guardianName: string;
  guardianPhone: string;
  course: string;
  courseName: string;
  lecturerGender: "male" | "female" | "no-preference";
  notes: string;
  status: "trial";
  fee: "due";
  attendance: string;
  registeredAt: string;
};

type DisplayStudent = (
  | (RegisteredStudent & { name: string; att: string; i: string })
  | (Student & { i: number })
);

function isRegisteredStudent(s: DisplayStudent): s is RegisteredStudent & { name: string; att: string; i: string } {
  return "lecturerGender" in s;
}

export default function StudentsTable() {
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [registeredStudents, setRegisteredStudents] = useState<RegisteredStudent[]>([]);
  const [q, setQ] = useState("");
  const [course, setCourse] = useState("");
  const [msg, setMsg] = useState("");
  const dlg = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("studentRegistrations") || "[]");
    setRegisteredStudents(stored);
  }, []);

  const say = (t: string) => { setMsg(t); setTimeout(() => setMsg(""), 2200); };

  const allStudents: DisplayStudent[] = [
    ...registeredStudents.map((r, idx) => ({
      ...r,
      name: r.fullName,
      att: r.attendance,
      i: `reg-${idx}`,
    })),
    ...students.map((s, i) => ({ ...s, i })),
  ];

  const shown = allStudents
    .filter((s) => s.name.toLowerCase().includes(q.toLowerCase()) && (!course || s.course === course));

  function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setStudents([{ name: String(f.get("name")).trim(), course: String(f.get("course")), status: "trial", fee: "due", att: "—" }, ...students]);
    e.currentTarget.reset();
    dlg.current?.close();
    say("Student added");
  }
  const toggle = (i: number) =>
    setStudents(students.map((s, n) => (n === i ? { ...s, status: s.status === "paused" ? "active" : "paused" } : s)));

  return (
    <>
      <PageHead title="Students" sub={`${allStudents.length} students on record`}
        action={<button onClick={() => dlg.current?.showModal()} className="rounded-md bg-[#b8892b] px-4 py-2 font-semibold text-white">Add student</button>} />
      <Card>
        <div className="mb-3 flex flex-wrap gap-2.5">
          <input className={`${input} min-w-44 flex-1`} type="search" placeholder="Search by name" aria-label="Search students" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className={input} aria-label="Filter by course" value={course} onChange={(e) => setCourse(e.target.value)}>
            <option value="">All courses</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-sm">
            <thead className="text-left text-[#5d6a66] dark:text-[#93a39e]">
              <tr>{["Name", "Course", "Lecturer Pref.", "Status", "Fees", "Attendance", ""].map((h) => <th key={h} className="border-b border-[#dfe4e0] p-2.5 font-semibold dark:border-[#26373a]">{h}</th>)}</tr>
            </thead>
            <tbody>
              {shown.length === 0 && <tr><td colSpan={7} className="p-2.5">No students match. Clear the search or pick another course.</td></tr>}
              {shown.map((s) => (
                <tr key={s.i} className="border-b border-[#dfe4e0] last:border-0 dark:border-[#26373a]">
                  <td className="p-2.5">{s.name}</td>
                  <td className="p-2.5">{courseName(s.course)}</td>
                  <td className="p-2.5">
                    {isRegisteredStudent(s) ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf5ef] px-2.5 py-0.5 text-xs font-semibold text-[#064E3B] dark:bg-[#1b2d2b] dark:text-emerald-400">
                        {s.lecturerGender === "male" && <Mars className="w-3 h-3" />}
                        {s.lecturerGender === "female" && <Venus className="w-3 h-3" />}
                        {s.lecturerGender === "no-preference" && <User className="w-3 h-3 text-gray-500" />}
                        {s.lecturerGender.charAt(0).toUpperCase() + s.lecturerGender.slice(1).replace("-", " ")}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                  <td className="p-2.5"><Pill value={s.status} /></td>
                  <td className="p-2.5"><Pill value={s.fee} /></td>
                  <td className="p-2.5">{s.att}</td>
                  <td className="space-x-3 p-2.5">
                    {isRegisteredStudent(s) ? (
                      <>
                        <button onClick={() => { const idx = parseInt(s.i.replace("reg-", "")); setRegisteredStudents(prev => { const next = prev.filter((_, n) => n !== idx); localStorage.setItem("studentRegistrations", JSON.stringify(next)); return next; }); say(`${s.name} removed`); }} className="font-semibold text-red-700 dark:text-red-400">Remove</button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => toggle(s.i)} className="font-semibold text-[#b8892b]">{s.status === "paused" ? "Resume" : "Pause"}</button>
                        <button onClick={() => { setStudents(students.filter((_, n) => n !== s.i)); say(`${s.name} removed`); }} className="font-semibold text-red-700 dark:text-red-400">Remove</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <dialog ref={dlg} className="m-auto w-[min(420px,92vw)] rounded-xl border border-[#dfe4e0] bg-white p-6 text-inherit backdrop:bg-black/45 dark:border-[#26373a] dark:bg-[#152220]">
        <form onSubmit={add} className="space-y-3">
          <h2 className="font-serif text-xl font-semibold">Add student</h2>
          <label className="block text-sm font-medium">Full name<input name="name" required className={`${input} mt-1 w-full`} /></label>
          <label className="block text-sm font-medium">Course
            <select name="course" className={`${input} mt-1 w-full`}>{courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          </label>
          <label className="block text-sm font-medium">Guardian email<input name="guardian" type="email" required className={`${input} mt-1 w-full`} /></label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => dlg.current?.close()} className="rounded-md border border-[#dfe4e0] px-4 py-2 dark:border-[#26373a]">Cancel</button>
            <button className="rounded-md bg-[#b8892b] px-4 py-2 font-semibold text-white">Add student</button>
          </div>
        </form>
      </dialog>
      <div role="status" className={`fixed bottom-5 left-1/2 -translate-x-1/2 rounded-md bg-[#17201e] px-4 py-2 text-white transition-opacity ${msg ? "opacity-100" : "opacity-0"}`}>{msg}</div>
    </>
  );
}