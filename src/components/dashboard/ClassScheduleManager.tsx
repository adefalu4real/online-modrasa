"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Calendar, ExternalLink, Pencil, Plus, Trash2, X } from "lucide-react";
import { Card, PageHead } from "@/components/dashboard/ui";
import { DAY_NAMES, SHORT_DAY_NAMES } from "@/lib/courses";

type CourseOption = {
  id: string;
  name: string;
  tutor: string | null;
  status: string;
};

type ScheduleItem = {
  id: string;
  title: string;
  courseId: string | null;
  tutor: string | null;
  dayOfWeek: number;
  startTime: string;
  endTime: string | null;
  meetingLink: string | null;
  notes: string | null;
  isActive: boolean;
  course: {
    id: string;
    name: string;
    category: string | null;
    tutor: string | null;
  } | null;
};

const emptyForm = {
  title: "",
  courseId: "",
  tutor: "",
  dayOfWeek: "0",
  startTime: "09:00",
  endTime: "",
  meetingLink: "",
  notes: "",
  isActive: true,
};

export default function ClassScheduleManager() {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [refreshKey, setRefreshKey] = useState(0);

  const reload = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchAll() {
      try {
        const [schedRes, courseRes] = await Promise.all([
          fetch("/api/admin/classes", { cache: "no-store" }),
          fetch("/api/admin/courses", { cache: "no-store" }),
        ]);

        const schedData = await schedRes.json();
        const courseData = await courseRes.json();

        if (!schedRes.ok) {
          throw new Error(schedData.error || "Unable to load schedules.");
        }

        if (!cancelled) {
          setSchedules(schedData.schedules ?? []);
          setCourses(courseData.courses ?? []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load class schedule."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchAll();
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  function openAdd() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function openEdit(item: ScheduleItem) {
    setForm({
      title: item.title,
      courseId: item.courseId ?? "",
      tutor: item.tutor ?? "",
      dayOfWeek: String(item.dayOfWeek),
      startTime: item.startTime,
      endTime: item.endTime ?? "",
      meetingLink: item.meetingLink ?? "",
      notes: item.notes ?? "",
      isActive: item.isActive,
    });
    setEditingId(item.id);
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/admin/classes", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          title: form.title,
          courseId: form.courseId || null,
          tutor: form.tutor || null,
          dayOfWeek: Number(form.dayOfWeek),
          startTime: form.startTime,
          endTime: form.endTime || null,
          meetingLink: form.meetingLink || null,
          notes: form.notes || null,
          isActive: form.isActive,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to save class schedule.");
      }

      setSuccess(data.message || "Schedule saved.");
      closeForm();
      reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save class schedule."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(item: ScheduleItem) {
    setError("");
    setSuccess("");
    try {
      const response = await fetch("/api/admin/classes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, isActive: !item.isActive }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not update schedule.");
      }
      setSuccess(`${item.title} ${!item.isActive ? "activated" : "paused"}.`);
      reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update schedule."
      );
    }
  }

  async function handleDelete(item: ScheduleItem) {
    if (!window.confirm(`Delete "${item.title}" from the class schedule?`)) {
      return;
    }

    setError("");
    setSuccess("");
    try {
      const response = await fetch("/api/admin/classes", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not delete schedule.");
      }
      setSuccess("Class session removed.");
      reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete schedule."
      );
    }
  }

  const todayDay = new Date().getDay();
  const todayItems = schedules.filter(
    (s) => s.dayOfWeek === todayDay && s.isActive
  );

  return (
    <>
      <PageHead
        title="Class schedule"
        sub="Manage weekly live classes, tutors, and session links"
        action={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-lg bg-[#064e3b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0b6b50]"
          >
            <Plus size={16} />
            Add Class Session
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

      <Card title="Weekly Timetable">
        {loading ? (
          <p className="py-8 text-center text-sm text-[#5d6a66]">
            Loading class schedule...
          </p>
        ) : schedules.length === 0 ? (
          <div className="py-10 text-center">
            <Calendar size={34} className="mx-auto mb-3 text-[#b8892b]" />
            <p className="font-semibold">No class sessions scheduled yet</p>
            <p className="mt-1 text-sm text-[#5d6a66] dark:text-[#93a39e]">
              Add your weekly sessions so students and administrators can see
              upcoming classes.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {SHORT_DAY_NAMES.map((shortName, dayIndex) => {
              const dayClasses = schedules.filter(
                (item) => item.dayOfWeek === dayIndex
              );
              if (dayClasses.length === 0) return null;

              return (
                <div
                  key={shortName}
                  className="rounded-lg border border-[#dfe4e0] p-4 dark:border-[#26373a]"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-serif text-lg font-semibold">
                      {DAY_NAMES[dayIndex]}
                    </h3>
                    {dayIndex === todayDay && (
                      <span className="rounded-full bg-[#eaf1ee] px-2.5 py-0.5 text-xs font-semibold text-[#064e3b] dark:bg-[#1b2d2b] dark:text-emerald-400">
                        Today
                      </span>
                    )}
                  </div>

                  <div className="space-y-3">
                    {dayClasses.map((item) => (
                      <div
                        key={item.id}
                        className={`rounded-lg border p-3 text-sm ${
                          item.isActive
                            ? "border-[#e5eae6] bg-[#fafbf9] dark:border-[#26373a] dark:bg-[#10201d]"
                            : "border-dashed border-gray-300 opacity-60 dark:border-gray-700"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-[#064e3b] dark:text-emerald-400">
                              {item.startTime}
                              {item.endTime ? ` – ${item.endTime}` : ""}
                            </p>
                            <p className="mt-0.5 font-semibold">{item.title}</p>
                            <p className="text-xs text-[#5d6a66] dark:text-[#93a39e]">
                              {item.course?.name
                                ? `${item.course.name} · `
                                : ""}
                              {item.tutor ||
                                item.course?.tutor ||
                                "Tutor not assigned"}
                            </p>
                          </div>
                        </div>

                        {item.meetingLink && (
                          <a
                            href={item.meetingLink}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#b8892b] hover:underline"
                          >
                            Join Link <ExternalLink size={12} />
                          </a>
                        )}

                        <div className="mt-3 flex flex-wrap gap-2 border-t border-[#dfe4e0] pt-2 dark:border-[#26373a]">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#064e3b] hover:underline dark:text-emerald-400"
                          >
                            <Pencil size={12} /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleToggleActive(item)}
                            className="text-xs font-semibold text-[#b8892b] hover:underline"
                          >
                            {item.isActive ? "Pause" : "Activate"}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(item)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline dark:text-red-400"
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card title={`Today (${DAY_NAMES[todayDay]})`} className="mt-4">
        {todayItems.length === 0 ? (
          <p className="py-4 text-sm text-[#5d6a66] dark:text-[#93a39e]">
            No active classes scheduled for today.
          </p>
        ) : (
          <ul className="divide-y divide-[#dfe4e0] text-sm dark:divide-[#26373a]">
            {todayItems.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-2.5"
              >
                <div>
                  <span className="font-semibold">{item.startTime}</span> ·{" "}
                  <span>{item.title}</span>
                </div>
                <span className="text-xs text-[#5d6a66] dark:text-[#93a39e]">
                  {item.tutor || item.course?.tutor || "Unassigned"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) closeForm();
          }}
        >
          <div className="my-auto w-full max-w-lg rounded-xl border border-[#dfe4e0] bg-white p-5 shadow-xl dark:border-[#26373a] dark:bg-[#152220]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold">
                {editingId ? "Edit Class Session" : "Add Class Session"}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Close"
                className="rounded p-1 hover:bg-[#eaf1ee] dark:hover:bg-[#1b2d2b]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Session title *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Tajweed Essentials · Group A"
                  className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2 text-sm dark:border-[#26373a] dark:bg-[#10201d]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Linked subject
                  </label>
                  <select
                    value={form.courseId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      const matched = courses.find((c) => c.id === nextId);
                      setForm({
                        ...form,
                        courseId: nextId,
                        tutor: form.tutor || matched?.tutor || "",
                      });
                    }}
                    className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2 text-sm dark:border-[#26373a] dark:bg-[#10201d]"
                  >
                    <option value="">General / Unlinked</option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Day of week *
                  </label>
                  <select
                    value={form.dayOfWeek}
                    onChange={(e) =>
                      setForm({ ...form, dayOfWeek: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2 text-sm dark:border-[#26373a] dark:bg-[#10201d]"
                  >
                    {DAY_NAMES.map((day, idx) => (
                      <option key={day} value={idx}>
                        {day}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Start time *
                  </label>
                  <input
                    type="time"
                    required
                    value={form.startTime}
                    onChange={(e) =>
                      setForm({ ...form, startTime: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2 text-sm dark:border-[#26373a] dark:bg-[#10201d]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    End time
                  </label>
                  <input
                    type="time"
                    value={form.endTime}
                    onChange={(e) =>
                      setForm({ ...form, endTime: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2 text-sm dark:border-[#26373a] dark:bg-[#10201d]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Tutor</label>
                <input
                  value={form.tutor}
                  onChange={(e) => setForm({ ...form, tutor: e.target.value })}
                  placeholder="Instructor name"
                  className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2 text-sm dark:border-[#26373a] dark:bg-[#10201d]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Meeting / classroom link
                </label>
                <input
                  type="url"
                  value={form.meetingLink}
                  onChange={(e) =>
                    setForm({ ...form, meetingLink: e.target.value })
                  }
                  placeholder="https://meet.google.com/..."
                  className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2 text-sm dark:border-[#26373a] dark:bg-[#10201d]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Notes</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2 text-sm dark:border-[#26373a] dark:bg-[#10201d]"
                />
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm({ ...form, isActive: e.target.checked })
                  }
                />
                Active session (visible to students)
              </label>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-lg border border-[#dfe4e0] px-4 py-2 text-sm dark:border-[#26373a]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#064e3b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b6b50] disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
