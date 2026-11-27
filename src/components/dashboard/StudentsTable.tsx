
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Card, PageHead, Pill } from "./ui";
import { courseName, courses } from "./data";
import { Mars, Venus, User } from "lucide-react";

const input =
  "min-w-0 rounded-md border border-[#dfe4e0] bg-white px-2.5 py-2 dark:border-[#26373a] dark:bg-[#152220]";

type Student = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  guardianName: string;
  guardianPhone: string;
  course: string;
  lecturerGender: "male" | "female" | "no-preference";
  status: "active" | "trial" | "paused";
  fee: "paid" | "due" | "overdue";
  attendance: string;
  notes: string | null;
  registeredAt: string;
};

function formatStudent(record: any): Student {
  return {
    id: record.id,
    fullName: record.fullName,
    email: record.email,
    phone: record.phone,
    guardianName: record.guardianName,
    guardianPhone: record.guardianPhone,
    course: record.course,
    lecturerGender: record.lecturerGender
      .toLowerCase()
      .replace("_", "-") as Student["lecturerGender"],
    status: record.status.toLowerCase() as Student["status"],
    fee: record.feeStatus.toLowerCase() as Student["fee"],
    attendance: record.attendance,
    notes: record.notes,
    registeredAt: record.createdAt,
  };
}

export default function StudentsTable() {
  const [students, setStudents] = useState<Student[]>([]);
  const [q, setQ] = useState("");
  const [course, setCourse] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Fetch students from the database
  useEffect(() => {
    let cancelled = false;

    async function loadStudents() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/students", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load students.");
        }

        if (!cancelled) {
          setStudents(data.map(formatStudent));
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadStudents();

    return () => {
      cancelled = true;
    };
  }, [refresh]);

  function say(message: string) {
    setMsg(message);
    window.setTimeout(() => setMsg(""), 2500);
  }

  // Add student to the database
  async function addStudent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formElement = e.currentTarget;
    setSaving(true);

    const form = new FormData(formElement);

    const payload = {
      fullName: String(form.get("fullName")).trim(),
      email: String(form.get("email")).trim(),
      phone: String(form.get("phone")).trim(),
      guardianName: String(form.get("guardianName")).trim(),
      guardianPhone: String(form.get("guardianPhone")).trim(),
      course: String(form.get("course")),
      lecturerGender: String(form.get("lecturerGender")),
      notes: String(form.get("notes") || "").trim(),
    };

    try {
      const response = await fetch("/api/students", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not add student.");
      }

      formElement.reset();
      setDialogOpen(false);
      setRefresh((value) => value + 1);
      say("Student added successfully.");
    } catch (err) {
      say(
        err instanceof Error
          ? err.message
          : "Could not add student."
      );
    } finally {
      setSaving(false);
    }
  }

  // Pause or resume a student
  async function toggleStudent(student: Student) {
    const newStatus =
      student.status === "paused" ? "ACTIVE" : "PAUSED";

    try {
      const response = await fetch("/api/students", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: student.id,
          status: newStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not update student.");
      }

      setRefresh((value) => value + 1);

      say(
        `${student.fullName} ${
          newStatus === "PAUSED" ? "paused" : "resumed"
        }.`
      );
    } catch (err) {
      say(
        err instanceof Error
          ? err.message
          : "Could not update student."
      );
    }
  }

  // Remove student from the database
  async function removeStudent(student: Student) {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${student.fullName}?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch("/api/students", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: student.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not remove student.");
      }

      setRefresh((value) => value + 1);
      say(`${student.fullName} removed.`);
    } catch (err) {
      say(
        err instanceof Error
          ? err.message
          : "Could not remove student."
      );
    }
  }

  // Search and course filtering
  const shown = students.filter(
    (student) =>
      student.fullName.toLowerCase().includes(q.toLowerCase()) &&
      (!course || student.course === course)
  );

  return (
    <>
      <PageHead
        title="Students"
        sub={`${students.length} students on record`}
        action={
          <button
            onClick={() => setDialogOpen(true)}
            className="rounded-md bg-[#b8892b] px-4 py-2 font-semibold text-white"
          >
            Add student
          </button>
        }
      />

      <Card>
        <div className="mb-3 flex flex-wrap gap-2.5">
          <input
            className={`${input} min-w-44 flex-1`}
            type="search"
            placeholder="Search by name"
            aria-label="Search students"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />

          <select
            className={input}
            aria-label="Filter by course"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
          >
            <option value="">All courses</option>

            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="p-4 text-sm text-gray-500">
            Loading students...
          </p>
        ) : error ? (
          <div className="p-4 text-sm text-red-600">
            {error}

            <button
              onClick={() => setRefresh((value) => value + 1)}
              className="ml-2 font-semibold underline"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-sm">
              <thead className="text-left text-[#5d6a66] dark:text-[#93a39e]">
                <tr>
                  {[
                    "Name",
                    "Course",
                    "Lecturer Pref.",
                    "Status",
                    "Fees",
                    "Attendance",
                    "",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="border-b border-[#dfe4e0] p-2.5 font-semibold dark:border-[#26373a]"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-2.5">
                      {students.length === 0
                        ? "No students have registered yet."
                        : "No students match. Clear the search or pick another course."}
                    </td>
                  </tr>
                )}

                {shown.map((student) => (
                  <tr
                    key={student.id}
                    className="border-b border-[#dfe4e0] last:border-0 dark:border-[#26373a]"
                  >
                    <td className="p-2.5">
                      {student.fullName}
                    </td>

                    <td className="p-2.5">
                      {courseName(student.course)}
                    </td>

                    <td className="p-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf5ef] px-2.5 py-0.5 text-xs font-semibold text-[#064E3B] dark:bg-[#1b2d2b] dark:text-emerald-400">
                        {student.lecturerGender === "male" && (
                          <Mars className="h-3 w-3" />
                        )}

                        {student.lecturerGender === "female" && (
                          <Venus className="h-3 w-3" />
                        )}

                        {student.lecturerGender === "no-preference" && (
                          <User className="h-3 w-3 text-gray-500" />
                        )}

                        {student.lecturerGender
                          .replace("-", " ")
                          .replace(/\b\w/g, (letter) =>
                            letter.toUpperCase()
                          )}
                      </span>
                    </td>

                    <td className="p-2.5">
                      <Pill value={student.status} />
                    </td>

                    <td className="p-2.5">
                      <Pill value={student.fee} />
                    </td>

                    <td className="p-2.5">
                      {student.attendance}
                    </td>

                    <td className="space-x-3 p-2.5">
                      <button
                        onClick={() => toggleStudent(student)}
                        className="font-semibold text-[#b8892b]"
                      >
                        {student.status === "paused"
                          ? "Resume"
                          : "Pause"}
                      </button>

                      <button
                        onClick={() => removeStudent(student)}
                        className="font-semibold text-red-700 dark:text-red-400"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add Student Dialog */}
      {dialogOpen && (
        <dialog
          open
          className="fixed inset-0 m-auto max-h-[90vh] w-[min(460px,92vw)] overflow-y-auto rounded-xl border border-[#dfe4e0] bg-white p-6 text-inherit shadow-xl backdrop:bg-black/45 dark:border-[#26373a] dark:bg-[#152220]"
        >
          <form onSubmit={addStudent} className="space-y-3">
            <h2 className="font-serif text-xl font-semibold">
              Add student
            </h2>

            <label className="block text-sm font-medium">
              Full name
              <input
                name="fullName"
                required
                className={`${input} mt-1 w-full`}
              />
            </label>

            <label className="block text-sm font-medium">
              Student email
              <input
                name="email"
                type="email"
                required
                className={`${input} mt-1 w-full`}
              />
            </label>

            <label className="block text-sm font-medium">
              Student phone
              <input
                name="phone"
                required
                className={`${input} mt-1 w-full`}
              />
            </label>

            <label className="block text-sm font-medium">
              Guardian name
              <input
                name="guardianName"
                required
                className={`${input} mt-1 w-full`}
              />
            </label>

            <label className="block text-sm font-medium">
              Guardian phone
              <input
                name="guardianPhone"
                required
                className={`${input} mt-1 w-full`}
              />
            </label>

            <label className="block text-sm font-medium">
              Course
              <select
                name="course"
                required
                className={`${input} mt-1 w-full`}
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium">
              Lecturer preference
              <select
                name="lecturerGender"
                className={`${input} mt-1 w-full`}
              >
                <option value="no-preference">No preference</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </label>

            <label className="block text-sm font-medium">
              Notes (optional)
              <textarea
                name="notes"
                rows={2}
                className={`${input} mt-1 w-full`}
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                className="rounded-md border border-[#dfe4e0] px-4 py-2 dark:border-[#26373a]"
              >
                Cancel
              </button>

              <button
                disabled={saving}
                className="rounded-md bg-[#b8892b] px-4 py-2 font-semibold text-white disabled:opacity-60"
              >
                {saving ? "Saving..." : "Add student"}
              </button>
            </div>
          </form>
        </dialog>
      )}

      <div
        role="status"
        className={`fixed bottom-5 left-1/2 -translate-x-1/2 rounded-md bg-[#17201e] px-4 py-2 text-white transition-opacity ${
          msg
            ? "opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        {msg}
      </div>
    </>
  );
}
