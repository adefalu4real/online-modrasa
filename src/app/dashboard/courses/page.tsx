
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Card, PageHead } from "@/components/dashboard/ui";
import {
  BookOpen,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Users,
  GraduationCap,
  RefreshCw,
} from "lucide-react";
import { COURSE_CATEGORIES, getCategoryLabel } from "@/lib/courses";

type CourseCategory =
  | "ARABIC_LANGUAGE"
  | "QURAN_STUDIES"
  | "ISLAMIC_STUDIES";

type Course = {
  id: string;
  name: string;
  slug: string;
  category: CourseCategory | null;
  description: string | null;
  level: string;
  tutor: string | null;
  fee: string | number;
  duration: string | null;
  capacity: number;
  syllabusProgress: number;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  _count?: {
    subjectEnrollments: number;
  };
};

const categories = COURSE_CATEGORIES.map((category) => ({
  value: category.value,
  label: category.label,
}));

const emptyForm = {
  name: "",
  category: "" as CourseCategory | "",
  description: "",
  level: "All levels",
  tutor: "",
  fee: "0",
  duration: "",
  capacity: "20",
  syllabusProgress: "0",
  status: "ACTIVE",
};

type CourseForm = typeof emptyForm;

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [form, setForm] = useState<CourseForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const loadCourses = useCallback(() => {
    setRefreshKey((value) => value + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchCourses() {
      try {
        const response = await fetch("/api/admin/courses", {
          cache: "no-store",
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load subjects");
        }

        if (!cancelled) {
          setCourses(data.courses ?? []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load subjects"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchCourses();

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  function openAddForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function openEditForm(course: Course) {
    setForm({
      name: course.name,
      category: course.category ?? "",
      description: course.description ?? "",
      level: course.level,
      tutor: course.tutor ?? "",
      fee: String(course.fee),
      duration: course.duration ?? "",
      capacity: String(course.capacity),
      syllabusProgress: String(course.syllabusProgress),
      status: course.status,
    });

    setEditingId(course.id);
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/admin/courses", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          id: editingId,
          fee: Number(form.fee),
          capacity: Number(form.capacity),
          syllabusProgress: Number(form.syllabusProgress),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save subject");
      }

      setSuccess(data.message || "Subject saved successfully");
      closeForm();
      loadCourses();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save subject"
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(course: Course) {
    setError("");
    setSuccess("");

    const nextStatus =
      course.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    try {
      const response = await fetch("/api/admin/courses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: course.id,
          status: nextStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update subject");
      }

      setSuccess(
        `${course.name} is now ${nextStatus.toLowerCase()}.`
      );

      loadCourses();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update subject"
      );
    }
  }

  async function deleteCourse(course: Course) {
    if (
      !window.confirm(
        `Delete "${course.name}"? This only works if no students are enrolled.`
      )
    ) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/admin/courses", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: course.id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete subject");
      }

      setSuccess(data.message || "Subject deleted successfully.");
      loadCourses();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete subject"
      );
    }
  }

  const filteredCourses = courses.filter((course) => {
    const searchTerm = search.toLowerCase();

    const matchesSearch =
      course.name.toLowerCase().includes(searchTerm) ||
      (course.tutor ?? "").toLowerCase().includes(searchTerm) ||
      getCategoryLabel(course.category).toLowerCase().includes(searchTerm);

    const matchesStatus =
      filter === "ALL" || course.status === filter;

    return matchesSearch && matchesStatus;
  });

  const activeCount = courses.filter(
    (course) => course.status === "ACTIVE"
  ).length;

  return (
    <>
      <PageHead
        title="Subjects Management"
        sub="Create, organise and manage subjects across your three madrasah categories"
        action={
          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex items-center gap-2 rounded-lg bg-[#064e3b] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6b50]"
          >
            <Plus size={17} />
            Add Subject
          </button>
        }
      />

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
          {success}
        </div>
      )}

      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#eaf1ee] p-3 text-[#064e3b] dark:bg-[#1b2d2b] dark:text-emerald-400">
              <BookOpen size={22} />
            </div>
            <div>
              <p className="text-sm text-[#5d6a66] dark:text-[#93a39e]">
                Total subjects
              </p>
              <p className="text-2xl font-semibold">{courses.length}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#f5eedf] p-3 text-[#9b7424] dark:bg-[#332b1c]">
              <GraduationCap size={22} />
            </div>
            <div>
              <p className="text-sm text-[#5d6a66] dark:text-[#93a39e]">
                Active subjects
              </p>
              <p className="text-2xl font-semibold">{activeCount}</p>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold">
              All Subjects
            </h2>
            <p className="text-sm text-[#5d6a66] dark:text-[#93a39e]">
              Manage subjects available under each learning category.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadCourses()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#dfe4e0] px-3 py-2 text-sm hover:bg-[#f5f7f5] disabled:opacity-50 dark:border-[#26373a] dark:hover:bg-[#1b2d2b]"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#82908a]"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search subject, tutor or category..."
              className="w-full rounded-lg border border-[#dfe4e0] bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#b8892b] dark:border-[#26373a] dark:bg-[#152220]"
            />
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-lg border border-[#dfe4e0] bg-white px-3 py-2.5 text-sm outline-none dark:border-[#26373a] dark:bg-[#152220]"
          >
            <option value="ALL">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-[#5d6a66]">
            Loading subjects...
          </p>
        ) : filteredCourses.length === 0 ? (
          <div className="py-12 text-center">
            <BookOpen
              size={38}
              className="mx-auto mb-3 text-[#b8892b]"
            />
            <h3 className="font-semibold">No subjects found</h3>
            <p className="mt-1 text-sm text-[#5d6a66] dark:text-[#93a39e]">
              {courses.length === 0
                ? "You have not added any subjects yet. Start by creating your first subject."
                : "Try changing your search or status filter."}
            </p>

            {courses.length === 0 && (
              <button
                type="button"
                onClick={openAddForm}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#064e3b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0b6b50]"
              >
                <Plus size={16} />
                Add your first subject
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map((course) => (
              <div
                key={course.id}
                className="rounded-lg border border-[#dfe4e0] p-4 dark:border-[#26373a]"
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-serif text-lg font-semibold">
                      {course.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#9b7424]">
                      {getCategoryLabel(course.category)}
                    </p>
                    <p className="mt-1 text-xs text-[#5d6a66] dark:text-[#93a39e]">
                      {course.level}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      course.status === "ACTIVE"
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                        : "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400"
                    }`}
                  >
                    {course.status}
                  </span>
                </div>

                {course.description && (
                  <p className="mb-3 text-sm text-[#5d6a66] dark:text-[#93a39e]">
                    {course.description}
                  </p>
                )}

                <div className="space-y-2 text-sm">
                  <p className="flex items-center gap-2 text-[#5d6a66] dark:text-[#93a39e]">
                    <Users size={15} />
                    Tutor: {course.tutor || "Not assigned"}
                  </p>
                  <p className="text-[#5d6a66] dark:text-[#93a39e]">
                    Fee: {Number(course.fee).toLocaleString()}
                  </p>
                  <p className="text-[#5d6a66] dark:text-[#93a39e]">
                    Duration: {course.duration || "Not specified"}
                  </p>
                  <p className="text-[#5d6a66] dark:text-[#93a39e]">
                    Enrolled: {course._count?.subjectEnrollments ?? 0} /{" "}
                    {course.capacity} students
                  </p>
                </div>

                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs text-[#5d6a66] dark:text-[#93a39e]">
                    <span>Syllabus progress</span>
                    <span>{course.syllabusProgress}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[#eaf1ee] dark:bg-[#1b2d2b]">
                    <div
                      className="h-full rounded-full bg-[#b8892b]"
                      style={{
                        width: `${course.syllabusProgress}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-[#dfe4e0] pt-3 dark:border-[#26373a]">
                  <button
                    type="button"
                    onClick={() => openEditForm(course)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#dfe4e0] px-3 py-2 text-xs font-semibold hover:bg-[#f5f7f5] dark:border-[#26373a] dark:hover:bg-[#1b2d2b]"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => void toggleStatus(course)}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                      course.status === "ACTIVE"
                        ? "bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-400"
                        : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400"
                    }`}
                  >
                    {course.status === "ACTIVE"
                      ? "Deactivate"
                      : "Activate"}
                  </button>

                  {(course._count?.subjectEnrollments ?? 0) === 0 && (
                    <button
                      type="button"
                      onClick={() => void deleteCourse(course)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-400"
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              closeForm();
            }
          }}
        >
          <div className="my-auto w-full max-w-2xl rounded-xl border border-[#dfe4e0] bg-white p-5 shadow-xl dark:border-[#26373a] dark:bg-[#152220]">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-2xl font-semibold">
                  {editingId ? "Edit Subject" : "Add New Subject"}
                </h2>
                <p className="text-sm text-[#5d6a66] dark:text-[#93a39e]">
                  Enter the subject information below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
                className="rounded-lg p-2 hover:bg-[#eaf1ee] dark:hover:bg-[#1b2d2b]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Subject name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="e.g. Quran Memorisation"
                  className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#b8892b] dark:border-[#26373a] dark:bg-[#10201d]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Main category *
                </label>
                <select
                  required
                  value={form.category}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      category: event.target.value as CourseCategory | "",
                    })
                  }
                  className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#b8892b] dark:border-[#26373a] dark:bg-[#10201d]"
                >
                  <option value="" disabled>
                    Select a category
                  </option>
                  {categories.map((category) => (
                    <option
                      key={category.value}
                      value={category.value}
                    >
                      {category.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-[#82908a]">
                  Choose which main learning category this subject belongs to.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  placeholder="Describe what students will learn..."
                  className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#b8892b] dark:border-[#26373a] dark:bg-[#10201d]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Level
                  </label>
                  <select
                    value={form.level}
                    onChange={(event) =>
                      setForm({ ...form, level: event.target.value })
                    }
                    className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2.5 text-sm dark:border-[#26373a] dark:bg-[#10201d]"
                  >
                    <option>All levels</option>
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Tutor
                  </label>
                  <input
                    value={form.tutor}
                    onChange={(event) =>
                      setForm({ ...form, tutor: event.target.value })
                    }
                    placeholder="Tutor name"
                    className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2.5 text-sm dark:border-[#26373a] dark:bg-[#10201d]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Subject fee
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.fee}
                    onChange={(event) =>
                      setForm({ ...form, fee: event.target.value })
                    }
                    className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2.5 text-sm dark:border-[#26373a] dark:bg-[#10201d]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Duration
                  </label>
                  <input
                    value={form.duration}
                    onChange={(event) =>
                      setForm({ ...form, duration: event.target.value })
                    }
                    placeholder="e.g. 12 weeks"
                    className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2.5 text-sm dark:border-[#26373a] dark:bg-[#10201d]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Student capacity
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.capacity}
                    onChange={(event) =>
                      setForm({ ...form, capacity: event.target.value })
                    }
                    className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2.5 text-sm dark:border-[#26373a] dark:bg-[#10201d]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Syllabus progress (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.syllabusProgress}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        syllabusProgress: event.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2.5 text-sm dark:border-[#26373a] dark:bg-[#10201d]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Availability
                  </label>
                  <select
                    value={form.status}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        status: event.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2.5 text-sm dark:border-[#26373a] dark:bg-[#10201d]"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </div>
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t border-[#dfe4e0] pt-4 dark:border-[#26373a]">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-lg border border-[#dfe4e0] px-4 py-2.5 text-sm font-semibold dark:border-[#26373a]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#064e3b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0b6b50] disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Subject"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
