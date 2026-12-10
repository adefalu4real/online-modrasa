"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, CheckCircle2, Loader2 } from "lucide-react";
import { COURSE_CATEGORIES } from "@/lib/courses";

type CourseOption = {
  id: string;
  name: string;
  category: string | null;
  level: string;
  duration: string | null;
};

type Props = {
  email: string;
  initialError?: string;
  initialFullName?: string;
  initialPhone?: string;
  initialGuardianName?: string;
  initialGuardianPhone?: string;
};

const errorMessages: Record<string, string> = {
  invalid_category: "Your selected learning category was invalid. Please select one below.",
  no_subjects: "Please choose at least one active subject to finish registering.",
  invalid_subjects: "One or more previously selected subjects are no longer active.",
  registration_failed: "We could not finish saving your registration. Please review and submit again.",
};

export default function CompleteRegistrationForm({
  email,
  initialError,
  initialFullName = "",
  initialPhone = "",
  initialGuardianName = "",
  initialGuardianPhone = "",
}: Props) {
  const router = useRouter();
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [category, setCategory] = useState("");
  const [subjectIds, setSubjectIds] = useState<string[]>([]);
  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone] = useState(initialPhone);
  const [guardianName, setGuardianName] = useState(initialGuardianName);
  const [guardianPhone, setGuardianPhone] = useState(initialGuardianPhone);
  const [lecturerGender, setLecturerGender] = useState("no-preference");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(
    initialError ? errorMessages[initialError] ?? "" : ""
  );

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/courses", { cache: "no-store" });
        const data = await response.json();
        if (!cancelled && Array.isArray(data)) {
          setCourses(data);
        }
      } catch {
        if (!cancelled) {
          setError("Could not load active subjects. Please refresh.");
        }
      } finally {
        if (!cancelled) {
          setLoadingCourses(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const availableSubjects = courses.filter((c) => c.category === category);

  function toggleSubject(id: string) {
    setSubjectIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!category) {
      setError("Please select a learning category.");
      return;
    }

    if (subjectIds.length === 0) {
      setError("Please select at least one subject.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/student/complete-registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          guardianName,
          guardianPhone,
          category,
          subjectIds,
          lecturerGender,
          notes,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Unable to complete registration.");
      }

      router.replace("/student/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to complete registration."
      );
      setSubmitting(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-xl border border-[#e4e5dc] bg-[#fafbf9] px-4 py-3 text-sm text-[#173d30] outline-none focus:border-[#176344] focus:bg-white";

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-3xl border border-[#e8ece6] bg-white p-6 shadow-xl sm:p-9"
    >
      <div className="flex items-center gap-3 border-b border-[#edf0eb] pb-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#176344] text-white">
          <BookOpen size={22} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#173d30]">
            Complete Your Enrolment
          </h1>
          <p className="text-xs text-gray-500">Signed in as {email}</p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-semibold text-[#344b40]">
          Learning Category *
        </label>
        <select
          required
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setSubjectIds([]);
          }}
          className={inputClass}
        >
          <option value="">Select a category</option>
          {COURSE_CATEGORIES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {category && (
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#344b40]">
            Select Subjects *
          </label>
          {loadingCourses ? (
            <p className="text-sm text-gray-500">Loading subjects...</p>
          ) : availableSubjects.length === 0 ? (
            <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
              No active subjects in this category right now.
            </p>
          ) : (
            <div className="space-y-2">
              {availableSubjects.map((subject) => {
                const checked = subjectIds.includes(subject.id);
                return (
                  <label
                    key={subject.id}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 text-sm ${
                      checked
                        ? "border-[#176344] bg-[#edf5ef]"
                        : "border-[#e8ece6] bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSubject(subject.id)}
                        className="h-4 w-4 accent-[#176344]"
                      />
                      <div>
                        <p className="font-semibold text-[#173d30]">
                          {subject.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {subject.level}
                          {subject.duration ? ` · ${subject.duration}` : ""}
                        </p>
                      </div>
                    </div>
                    {checked && (
                      <CheckCircle2 size={17} className="text-[#176344]" />
                    )}
                  </label>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-semibold text-[#344b40]">
            Full Name *
          </label>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#344b40]">
            Phone Number *
          </label>
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#344b40]">
            Guardian Name *
          </label>
          <input
            required
            value={guardianName}
            onChange={(e) => setGuardianName(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-[#344b40]">
            Guardian Phone *
          </label>
          <input
            required
            value={guardianPhone}
            onChange={(e) => setGuardianPhone(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#344b40]">
          Lecturer Preference
        </label>
        <select
          value={lecturerGender}
          onChange={(e) => setLecturerGender(e.target.value)}
          className={inputClass}
        >
          <option value="no-preference">No Preference</option>
          <option value="male">Male Lecturer</option>
          <option value="female">Female Lecturer</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#344b40]">
          Additional Notes (Optional)
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#176344] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#104c33] disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 size={17} className="animate-spin" />
            Saving Registration...
          </>
        ) : (
          "Finish Registration"
        )}
      </button>
    </form>
  );
}
