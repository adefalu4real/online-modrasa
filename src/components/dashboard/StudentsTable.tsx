"use client";
import { useRef, useState } from "react";
import { Card, PageHead, Pill } from "./ui";
import { courseName, courses, initialStudents, type Student } from "./data";

const input = "min-w-0 rounded-md border border-[#dfe4e0] bg-white px-2.5 py-2 dark:border-[#26373a] dark:bg-[#152220]";

export default function StudentsTable() {
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [q, setQ] = useState("");
  const [course, setCourse] = useState("");
  const [msg, setMsg] = useState("");
  const dlg = useRef<HTMLDialogElement>(null);

  const say = (t: string) => { setMsg(t); setTimeout(() => setMsg(""), 2200); };
  const shown = students
    .map((s, i) => ({ ...s, i }))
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
      <PageHead title="Students" sub={`${students.length} students on record`}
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
              <tr>{["Name", "Course", "Status", "Fees", "Attendance", ""].map((h) => <th key={h} className="border-b border-[#dfe4e0] p-2.5 font-semibold dark:border-[#26373a]">{h}</th>)}</tr>
            </thead>
            <tbody>
              {shown.length === 0 && <tr><td colSpan={6} className="p-2.5">No students match. Clear the search or pick another course.</td></tr>}
              {shown.map((s) => (
                <tr key={s.i} className="border-b border-[#dfe4e0] last:border-0 dark:border-[#26373a]">
                  <td className="p-2.5">{s.name}</td>
                  <td className="p-2.5">{courseName(s.course)}</td>
                  <td className="p-2.5"><Pill value={s.status} /></td>
                  <td className="p-2.5"><Pill value={s.fee} /></td>
                  <td className="p-2.5">{s.att}</td>
                  <td className="space-x-3 p-2.5">
                    <button onClick={() => toggle(s.i)} className="font-semibold text-[#b8892b]">{s.status === "paused" ? "Resume" : "Pause"}</button>
                    <button onClick={() => { setStudents(students.filter((_, n) => n !== s.i)); say(`${s.name} removed`); }} className="font-semibold text-red-700 dark:text-red-400">Remove</button>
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
