"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Plus, X } from "lucide-react";
import { COURSE_CATEGORIES } from "@/lib/courses";

type ActiveCourseOption = {
  id: string;
  name: string;
  category: string | null;
  level: string;
  duration: string | null;
};

type Props = {
  activeCourses: ActiveCourseOption[];
  enrolledCourseIds: string[];
};

export default function StudentEnrollModal({
  activeCourses,
  enrolledCourseIds,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<string>("ARABIC_LANGUAGE");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const availableSubjects = activeCourses.filter(
    (c) => c.category === category && !enrolledCourseIds.includes(c.id)
  );

  function toggleSubject(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (selectedIds.length === 0) {
      setError("Please select at least one subject.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/student/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          subjectIds: selectedIds,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to add subjects.");
      }

      setMessage(data.message || "Enrolment updated.");
      setSelectedIds([]);
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add subjects.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setError("");
            setMessage("");
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[#173e31] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#245943]"
        >
          <Plus size={16} />
          Add Category or Subjects
        </button>

        {message && (
          <span className="text-xs font-semibold text-emerald-700">
            {message}
          </span>
        )}
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !submitting) setOpen(false);
          }}
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#173e31]">
                  Enrol in Additional Subjects
                </h3>
                <p className="text-xs text-gray-500">
                  Choose a category and pick subjects to add to your study plan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            {error && (
              <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#173e31]">
                  Learning Category
                </label>
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setSelectedIds([]);
                  }}
                  className="w-full rounded-xl border border-gray-200 bg-[#fafbf9] px-3.5 py-2.5 text-sm text-[#173e31]"
                >
                  {COURSE_CATEGORIES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="mb-2 text-sm font-semibold text-[#173e31]">
                  Available Subjects
                </p>

                {availableSubjects.length === 0 ? (
                  <p className="rounded-xl bg-[#f7f8f2] p-4 text-sm text-gray-600">
                    You are already enrolled in all active subjects in this
                    category, or none are available yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {availableSubjects.map((subject) => {
                      const checked = selectedIds.includes(subject.id);
                      return (
                        <label
                          key={subject.id}
                          className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 text-sm ${
                            checked
                              ? "border-[#173e31] bg-[#edf4ef]"
                              : "border-gray-200 bg-white"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleSubject(subject.id)}
                              className="h-4 w-4 accent-[#173e31]"
                            />
                            <div>
                              <p className="font-semibold text-[#173e31]">
                                {subject.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {subject.level}
                                {subject.duration
                                  ? ` · ${subject.duration}`
                                  : ""}
                              </p>
                            </div>
                          </div>
                          {checked && (
                            <CheckCircle2
                              size={17}
                              className="text-[#173e31]"
                            />
                          )}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || availableSubjects.length === 0}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#173e31] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#245943] disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      Enrolling...
                    </>
                  ) : (
                    "Confirm Enrolment"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
