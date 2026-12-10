"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Search,
  Eye,
  Pencil,
  X,
  Mars,
  Venus,
  User,
} from "lucide-react";
import { Card, PageHead, Pill } from "./ui";
import { getCategoryLabel } from "@/lib/courses";

type CourseOption = {
  id: string;
  name: string;
  slug: string;
  category: string | null;
  status: string;
};

type RawEnrollmentRecord = {
  id: string;
  course: {
    id: string;
    name: string;
    slug: string;
    category: string | null;
    tutor: string | null;
    fee: number | string;
    duration: string | null;
    status: string;
  };
};

type RawCategoryRegistrationRecord = {
  id: string;
  category: string;
  matricNumber: string;
  enrollments?: RawEnrollmentRecord[];
};

type RawStudentRecord = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail?: string | null;
  course: string;
  lecturerGender: string;
  status: string;
  feeStatus: string;
  attendance?: string | null;
  notes?: string | null;
  matricNumber?: string | null;
  passportStatus?: string | null;
  createdAt: string;
  categoryRegistrations?: RawCategoryRegistrationRecord[];
};

type Student = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string | null;
  course: string;
  lecturerGender: "male" | "female" | "no-preference";
  status: "active" | "trial" | "paused";
  fee: "paid" | "due" | "overdue";
  attendance: string;
  notes: string | null;
  matricNumber: string | null;
  passportStatus: string;
  registeredAt: string;
  categoryRegistrations: {
    id: string;
    category: string;
    matricNumber: string;
    enrollments: RawEnrollmentRecord[];
  }[];
};

const input =
  "min-w-0 rounded-md border border-[#dfe4e0] bg-white px-3 py-2 text-sm dark:border-[#26373a] dark:bg-[#152220]";

const labelClass = "block text-sm font-medium";

const modalClass =
  "fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4";

const modalPanel =
  "my-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#dfe4e0] bg-white p-5 shadow-2xl dark:border-[#26373a] dark:bg-[#152220]";

function formatStudent(record: RawStudentRecord): Student {
  return {
    id: record.id,
    fullName: record.fullName,
    email: record.email,
    phone: record.phone,
    guardianName: record.guardianName,
    guardianPhone: record.guardianPhone,
    guardianEmail: record.guardianEmail ?? null,
    course: record.course,
    lecturerGender: String(record.lecturerGender)
      .toLowerCase()
      .replace("_", "-") as Student["lecturerGender"],
    status: String(record.status).toLowerCase() as Student["status"],
    fee: String(record.feeStatus).toLowerCase() as Student["fee"],
    attendance: record.attendance ?? "—",
    notes: record.notes ?? null,
    matricNumber: record.matricNumber ?? null,
    passportStatus: record.passportStatus ?? "NOT_SUBMITTED",
    registeredAt: record.createdAt,
    categoryRegistrations: (record.categoryRegistrations ?? []).map(
      (registration) => ({
        id: registration.id,
        category: registration.category,
        matricNumber: registration.matricNumber,
        enrollments: registration.enrollments ?? [],
      })
    ),
  };
}

export default function StudentsTable() {
  const [students, setStudents] = useState<Student[]>([]);
  const [availableCourses, setAvailableCourses] = useState<CourseOption[]>([]);
  const [q, setQ] = useState("");
  const [course, setCourse] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [feeFilter, setFeeFilter] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] =
    useState<Student | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadStudents() {
      setError("");

      try {
        const [studentRes, coursesRes] = await Promise.all([
          fetch("/api/student", { cache: "no-store" }),
          fetch("/api/admin/courses", { cache: "no-store" }),
        ]);

        const data = await studentRes.json();

        if (!studentRes.ok) {
          throw new Error(data.error || "Unable to load students.");
        }

        const coursesData = coursesRes.ok ? await coursesRes.json() : null;

        if (!cancelled) {
          setStudents((data as RawStudentRecord[]).map(formatStudent));
          if (coursesData && Array.isArray(coursesData.courses)) {
            setAvailableCourses(coursesData.courses);
          }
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

    void loadStudents();

    return () => {
      cancelled = true;
    };
  }, [refresh]);

  function say(message: string) {
    setMsg(message);
    window.setTimeout(() => setMsg(""), 3000);
  }

  async function readResponse(response: Response) {
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Something went wrong.");
    }

    return data;
  }

  function closeDialogs() {
    setAddDialogOpen(false);
    setProfileOpen(false);
    setEditDialogOpen(false);
    setSelectedStudent(null);
  }

  async function addStudent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formElement = e.currentTarget;
    const form = new FormData(formElement);

    const payload = {
      fullName: String(form.get("fullName")).trim(),
      email: String(form.get("email")).trim(),
      phone: String(form.get("phone")).trim(),
      guardianName: String(form.get("guardianName")).trim(),
      guardianPhone: String(form.get("guardianPhone")).trim(),
      guardianEmail: String(form.get("guardianEmail") || "").trim(),
      course: String(form.get("course")),
      lecturerGender: String(form.get("lecturerGender")),
      notes: String(form.get("notes") || "").trim(),
    };

    setSaving(true);

    try {
      const response = await fetch("/api/student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      await readResponse(response);

      formElement.reset();
      setAddDialogOpen(false);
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

  async function editStudent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!selectedStudent) return;

    const form = new FormData(e.currentTarget);

    const payload = {
      id: selectedStudent.id,
      fullName: String(form.get("fullName")).trim(),
      email: String(form.get("email")).trim(),
      phone: String(form.get("phone")).trim(),
      guardianName: String(form.get("guardianName")).trim(),
      guardianPhone: String(form.get("guardianPhone")).trim(),
      guardianEmail: String(form.get("guardianEmail") || "").trim(),
      course: String(form.get("course")),
      lecturerGender: String(form.get("lecturerGender")),
      status: String(form.get("status")),
      feeStatus: String(form.get("feeStatus")),
      attendance: String(form.get("attendance") || "").trim(),
      notes: String(form.get("notes") || "").trim(),
    };

    setSaving(true);

    try {
      const response = await fetch("/api/student", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      await readResponse(response);

      closeDialogs();
      setRefresh((value) => value + 1);
      say("Student information updated successfully.");
    } catch (err) {
      say(
        err instanceof Error
          ? err.message
          : "Could not update student."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleStudent(student: Student) {
    const newStatus =
      student.status === "paused" ? "ACTIVE" : "PAUSED";

    try {
      const response = await fetch("/api/student", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: student.id,
          status: newStatus,
        }),
      });

      await readResponse(response);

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

  async function removeStudent(student: Student) {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${student.fullName}?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch("/api/student", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: student.id }),
      });

      await readResponse(response);

      closeDialogs();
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

  const shown = students.filter((student) => {
    const search = q.toLowerCase();

    const matchesSearch =
      student.fullName.toLowerCase().includes(search) ||
      student.email.toLowerCase().includes(search) ||
      student.phone.toLowerCase().includes(search) ||
      (student.matricNumber ?? "").toLowerCase().includes(search) ||
      student.categoryRegistrations.some((registration) =>
        registration.matricNumber.toLowerCase().includes(search)
      ) ||
      student.categoryRegistrations.some((registration) =>
        registration.enrollments.some((enrollment) =>
          enrollment.course.name.toLowerCase().includes(search)
        )
      );

    const matchesCourse =
      !course ||
      student.course === course ||
      student.categoryRegistrations.some((registration) =>
        registration.enrollments.some(
          (enrollment) =>
            enrollment.course.id === course || enrollment.course.name === course
        )
      );

    return (
      matchesSearch &&
      matchesCourse &&
      (!statusFilter || student.status === statusFilter) &&
      (!feeFilter || student.fee === feeFilter)
    );
  });

  function openProfile(student: Student) {
    setSelectedStudent(student);
    setProfileOpen(true);
  }

  function openEdit(student: Student) {
    setSelectedStudent(student);
    setProfileOpen(false);
    setEditDialogOpen(true);
  }

  function passportLabel(value: string) {
    switch (value) {
      case "APPROVED":
        return "Approved";
      case "PENDING":
        return "Pending review";
      case "REJECTED":
        return "Rejected";
      default:
        return "Not submitted";
    }
  }

  const lecturerOptions = [
    { value: "MALE", label: "Male" },
    { value: "FEMALE", label: "Female" },
    { value: "NO_PREFERENCE", label: "No preference" },
  ];

  return (
    <>
      <PageHead
        title="Students"
        sub={`${students.length} students on record`}
        action={
          <button
            onClick={() => setAddDialogOpen(true)}
            className="rounded-md bg-[#b8892b] px-4 py-2 font-semibold text-white hover:bg-[#a77920]"
          >
            + Add student
          </button>
        }
      />

      <Card>
        <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              className={`${input} w-full pl-9`}
              type="search"
              placeholder="Name, email, phone or matric no."
              aria-label="Search students"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <select
            className={input}
            aria-label="Filter by subject"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
          >
            <option value="">All subjects</option>
            {availableCourses.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            className={input}
            aria-label="Filter by student status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All student statuses</option>
            <option value="active">Active</option>
            <option value="trial">Trial</option>
            <option value="paused">Paused</option>
          </select>

          <select
            className={input}
            aria-label="Filter by fee status"
            value={feeFilter}
            onChange={(e) => setFeeFilter(e.target.value)}
          >
            <option value="">All fee statuses</option>
            <option value="paid">Paid</option>
            <option value="due">Due</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>

        <div className="mb-3 flex items-center justify-between text-xs text-gray-500">
          <span>
            Showing {shown.length} of {students.length} students
          </span>

          {(q || course || statusFilter || feeFilter) && (
            <button
              onClick={() => {
                setQ("");
                setCourse("");
                setStatusFilter("");
                setFeeFilter("");
              }}
              className="font-semibold text-[#b8892b]"
            >
              Clear filters
            </button>
          )}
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
                    "Student",
                    "Category / Matric number",
                    "Registered subjects",
                    "Lecturer",
                    "Status",
                    "Fees",
                    "Attendance",
                    "Actions",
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
                    <td
                      colSpan={8}
                      className="p-5 text-center text-sm text-gray-500"
                    >
                      {students.length === 0
                        ? "No students have registered yet."
                        : "No students match your search or filters."}
                    </td>
                  </tr>
                )}

                {shown.map((student) => (
                  <tr
                    key={student.id}
                    className="border-b border-[#dfe4e0] last:border-0 dark:border-[#26373a]"
                  >
                    <td className="p-2.5">
                      <div className="font-semibold">
                        {student.fullName}
                      </div>
                      <div className="text-xs text-gray-500">
                        {student.email}
                      </div>
                    </td>

                    <td className="p-2.5">
                      {student.categoryRegistrations.length > 0 ? (
                        <div className="space-y-2">
                          {student.categoryRegistrations.map(
                            (registration) => (
                              <div key={registration.id}>
                                <p className="font-semibold">
                                  {getCategoryLabel(registration.category)}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {registration.matricNumber}
                                </p>
                              </div>
                            )
                          )}
                        </div>
                      ) : (
                        <div>
                          <p className="text-xs text-gray-500">
                            No category registration
                          </p>
                          <p className="text-xs">
                            {student.matricNumber || "—"}
                          </p>
                        </div>
                      )}
                    </td>

                    <td className="p-2.5">
                      {student.categoryRegistrations.length > 0 ? (
                        <div className="space-y-2">
                          {student.categoryRegistrations.map(
                            (registration) => (
                              <div
                                key={registration.id}
                                className="space-y-1"
                              >
                                {registration.enrollments.length > 0 ? (
                                  registration.enrollments.map(
                                    (enrollment) => (
                                      <p
                                        key={enrollment.id}
                                        className="text-sm"
                                      >
                                        {enrollment.course.name}
                                      </p>
                                    )
                                  )
                                ) : (
                                  <p className="text-xs text-gray-500">
                                    No subjects enrolled
                                  </p>
                                )}
                              </div>
                            )
                          )}
                        </div>
                      ) : (
                        <span>{student.course}</span>
                      )}
                    </td>

                    <td className="p-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf5ef] px-2.5 py-1 text-xs font-semibold text-[#064E3B] dark:bg-[#1b2d2b] dark:text-emerald-400">
                        {student.lecturerGender === "male" && (
                          <Mars className="h-3 w-3" />
                        )}
                        {student.lecturerGender === "female" && (
                          <Venus className="h-3 w-3" />
                        )}
                        {student.lecturerGender === "no-preference" && (
                          <User className="h-3 w-3" />
                        )}
                        {student.lecturerGender.replace("-", " ")}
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

                    <td className="p-2.5">
                      <div className="flex items-center gap-3">
                        <button
                          title="View student profile"
                          aria-label={`View ${student.fullName}`}
                          onClick={() => openProfile(student)}
                          className="text-[#064E3B] hover:text-[#b8892b] dark:text-emerald-400"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        <button
                          title="Edit student"
                          aria-label={`Edit ${student.fullName}`}
                          onClick={() => openEdit(student)}
                          className="text-[#b8892b]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>

                        <button
                          onClick={() => toggleStudent(student)}
                          className="font-semibold text-[#b8892b]"
                        >
                          {student.status === "paused" ? "Resume" : "Pause"}
                        </button>

                        <button
                          onClick={() => removeStudent(student)}
                          className="font-semibold text-red-700 dark:text-red-400"
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add Student Modal */}
      {addDialogOpen && (
        <div className={modalClass}>
          <div className={modalPanel}>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl font-semibold">
                  Add student
                </h2>
                <p className="text-xs text-gray-500">
                  Enter the student&apos;s registration details.
                </p>
              </div>

              <button onClick={closeDialogs} aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={addStudent} className="space-y-3">
              <label className={labelClass}>
                Full name
                <input
                  name="fullName"
                  required
                  className={`${input} mt-1 w-full`}
                />
              </label>

              <label className={labelClass}>
                Student email
                <input
                  name="email"
                  type="email"
                  required
                  className={`${input} mt-1 w-full`}
                />
              </label>

              <label className={labelClass}>
                Student phone
                <input
                  name="phone"
                  required
                  className={`${input} mt-1 w-full`}
                />
              </label>

              <label className={labelClass}>
                Guardian name
                <input
                  name="guardianName"
                  required
                  className={`${input} mt-1 w-full`}
                />
              </label>

              <label className={labelClass}>
                Guardian phone
                <input
                  name="guardianPhone"
                  required
                  className={`${input} mt-1 w-full`}
                />
              </label>

              <label className={labelClass}>
                Guardian email (optional)
                <input
                  name="guardianEmail"
                  type="email"
                  className={`${input} mt-1 w-full`}
                />
              </label>

              <label className={labelClass}>
                Subject
                <select
                  name="course"
                  required
                  defaultValue=""
                  className={`${input} mt-1 w-full`}
                >
                  <option value="" disabled>
                    Select a subject
                  </option>
                  {availableCourses.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className={labelClass}>
                Lecturer preference
                <select
                  name="lecturerGender"
                  defaultValue="NO_PREFERENCE"
                  className={`${input} mt-1 w-full`}
                >
                  {lecturerOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className={labelClass}>
                Notes (optional)
                <textarea
                  name="notes"
                  rows={3}
                  className={`${input} mt-1 w-full`}
                />
              </label>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={closeDialogs}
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
          </div>
        </div>
      )}

      {/* Student Profile Modal */}
      {profileOpen && selectedStudent && (
        <div className={modalClass}>
          <div className={modalPanel}>
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="font-serif text-xl font-semibold">
                  Student profile
                </h2>
                <p className="text-xs text-gray-500">
                  Student information and registration details.
                </p>
              </div>

              <button onClick={closeDialogs} aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-5 flex items-center gap-3 rounded-lg bg-[#f4f6f2] p-4 dark:bg-[#1b2d2b]">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#064E3B] text-lg font-semibold text-white">
                {selectedStudent.fullName.charAt(0).toUpperCase()}
              </div>

              <div>
                <h3 className="font-semibold">
                  {selectedStudent.fullName}
                </h3>
                <p className="text-xs text-gray-500">
                  {selectedStudent.matricNumber || "Matric number pending"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ProfileField
                label="Email"
                value={selectedStudent.email}
              />

              <ProfileField
                label="Phone"
                value={selectedStudent.phone}
              />

              <ProfileField
                label="Course"
                value={selectedStudent.course}
              />

              <ProfileField
                label="Lecturer preference"
                value={selectedStudent.lecturerGender.replace("-", " ")}
              />

              <ProfileField
                label="Student status"
                value={selectedStudent.status}
              />

              <ProfileField
                label="Fee status"
                value={selectedStudent.fee}
              />

              <ProfileField
                label="Attendance"
                value={selectedStudent.attendance}
              />

              <ProfileField
                label="Passport verification"
                value={passportLabel(selectedStudent.passportStatus)}
              />

              <ProfileField
                label="Guardian name"
                value={selectedStudent.guardianName}
              />

              <ProfileField
                label="Guardian phone"
                value={selectedStudent.guardianPhone}
              />

              <ProfileField
                label="Guardian email"
                value={selectedStudent.guardianEmail || "Not provided"}
              />

              <ProfileField
                label="Registration date"
                value={
                  selectedStudent.registeredAt
                    ? new Date(
                        selectedStudent.registeredAt
                      ).toLocaleDateString()
                    : "—"
                }
              />
            </div>

            <div className="mt-5 rounded-lg border border-[#dfe4e0] p-4 dark:border-[#26373a]">
              <h3 className="mb-3 text-sm font-semibold">
                Category registrations and subjects
              </h3>

              {selectedStudent.categoryRegistrations.length > 0 ? (
                <div className="space-y-4">
                  {selectedStudent.categoryRegistrations.map(
                    (registration) => (
                      <div key={registration.id}>
                        <p className="font-semibold">
                          {getCategoryLabel(registration.category)}
                        </p>

                        <p className="mb-2 text-xs text-gray-500">
                          Matric number: {registration.matricNumber}
                        </p>

                        {registration.enrollments.length > 0 ? (
                          <ul className="list-disc space-y-1 pl-5 text-sm">
                            {registration.enrollments.map(
                              (enrollment) => (
                                <li key={enrollment.id}>
                                  {enrollment.course.name}
                                </li>
                              )
                            )}
                          </ul>
                        ) : (
                          <p className="text-xs text-gray-500">
                            No subjects enrolled
                          </p>
                        )}
                      </div>
                    )
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  No category registrations found.
                </p>
              )}
            </div>

            {selectedStudent.notes && (
              <div className="mt-4 rounded-lg border border-[#dfe4e0] p-3 dark:border-[#26373a]">
                <p className="mb-1 text-xs font-semibold text-gray-500">
                  Notes
                </p>
                <p className="whitespace-pre-wrap text-sm">
                  {selectedStudent.notes}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                onClick={() => openEdit(selectedStudent)}
                className="rounded-md bg-[#b8892b] px-4 py-2 font-semibold text-white"
              >
                Edit student
              </button>

              <button
                onClick={closeDialogs}
                className="rounded-md border border-[#dfe4e0] px-4 py-2 dark:border-[#26373a]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {editDialogOpen && selectedStudent && (
        <div className={modalClass}>
          <div className={modalPanel}>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl font-semibold">
                  Edit student
                </h2>
                <p className="text-xs text-gray-500">
                  Update this student&apos;s information.
                </p>
              </div>

              <button onClick={closeDialogs} aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={editStudent} className="space-y-3">
              <label className={labelClass}>
                Full name
                <input
                  name="fullName"
                  required
                  defaultValue={selectedStudent.fullName}
                  className={`${input} mt-1 w-full`}
                />
              </label>

              <label className={labelClass}>
                Student email
                <input
                  name="email"
                  type="email"
                  required
                  defaultValue={selectedStudent.email}
                  className={`${input} mt-1 w-full`}
                />
              </label>

              <label className={labelClass}>
                Student phone
                <input
                  name="phone"
                  required
                  defaultValue={selectedStudent.phone}
                  className={`${input} mt-1 w-full`}
                />
              </label>

              <label className={labelClass}>
                Guardian name
                <input
                  name="guardianName"
                  required
                  defaultValue={selectedStudent.guardianName}
                  className={`${input} mt-1 w-full`}
                />
              </label>

              <label className={labelClass}>
                Guardian phone
                <input
                  name="guardianPhone"
                  required
                  defaultValue={selectedStudent.guardianPhone}
                  className={`${input} mt-1 w-full`}
                />
              </label>

              <label className={labelClass}>
                Guardian email
                <input
                  name="guardianEmail"
                  type="email"
                  defaultValue={selectedStudent.guardianEmail || ""}
                  className={`${input} mt-1 w-full`}
                />
              </label>

              <label className={labelClass}>
                Primary subject
                <select
                  name="course"
                  defaultValue={selectedStudent.course}
                  className={`${input} mt-1 w-full`}
                >
                  {!availableCourses.some(
                    (c) => c.name === selectedStudent.course
                  ) && (
                    <option value={selectedStudent.course}>
                      {selectedStudent.course}
                    </option>
                  )}
                  {availableCourses.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className={labelClass}>
                Lecturer preference
                <select
                  name="lecturerGender"
                  defaultValue={selectedStudent.lecturerGender
                    .toUpperCase()
                    .replace("-", "_")}
                  className={`${input} mt-1 w-full`}
                >
                  {lecturerOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className={labelClass}>
                Student status
                <select
                  name="status"
                  defaultValue={selectedStudent.status.toUpperCase()}
                  className={`${input} mt-1 w-full`}
                >
                  <option value="TRIAL">Trial</option>
                  <option value="ACTIVE">Active</option>
                  <option value="PAUSED">Paused</option>
                </select>
              </label>

              <label className={labelClass}>
                Fee status
                <select
                  name="feeStatus"
                  defaultValue={selectedStudent.fee.toUpperCase()}
                  className={`${input} mt-1 w-full`}
                >
                  <option value="PAID">Paid</option>
                  <option value="DUE">Due</option>
                  <option value="OVERDUE">Overdue</option>
                </select>
              </label>

              <label className={labelClass}>
                Attendance
                <input
                  name="attendance"
                  required
                  defaultValue={selectedStudent.attendance}
                  placeholder="e.g. 95% or —"
                  className={`${input} mt-1 w-full`}
                />
              </label>

              <label className={labelClass}>
                Notes
                <textarea
                  name="notes"
                  rows={3}
                  defaultValue={selectedStudent.notes || ""}
                  className={`${input} mt-1 w-full`}
                />
              </label>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={closeDialogs}
                  className="rounded-md border border-[#dfe4e0] px-4 py-2 dark:border-[#26373a]"
                >
                  Cancel
                </button>

                <button
                  disabled={saving}
                  className="rounded-md bg-[#b8892b] px-4 py-2 font-semibold text-white disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notification */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-md bg-[#17201e] px-4 py-2 text-sm text-white shadow-lg transition-opacity ${
          msg ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {msg}
      </div>
    </>
  );
}

function ProfileField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold text-gray-500">
        {label}
      </p>
      <p className="break-words text-sm capitalize">{value}</p>
    </div>
  );
}
