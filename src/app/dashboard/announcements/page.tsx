"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Megaphone, Pin, Plus, Trash2, X } from "lucide-react";
import { Card, PageHead } from "@/components/dashboard/ui";
import { COURSE_CATEGORIES, getCategoryLabel } from "@/lib/courses";

type Announcement = {
  id: string;
  title: string;
  body: string;
  category: string | null;
  pinned: boolean;
  isPublished: boolean;
  createdAt: string;
};

const emptyForm = {
  title: "",
  body: "",
  category: "",
  pinned: false,
  isPublished: true,
};

export default function AnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [refreshKey, setRefreshKey] = useState(0);

  const reload = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/admin/announcements", {
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Unable to load notices.");
        if (!cancelled) {
          setItems(data.announcements ?? []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load announcements."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  function openNew() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function openEdit(item: Announcement) {
    setForm({
      title: item.title,
      body: item.body,
      category: item.category ?? "",
      pinned: item.pinned,
      isPublished: item.isPublished,
    });
    setEditingId(item.id);
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/admin/announcements", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          title: form.title,
          body: form.body,
          category: form.category || null,
          pinned: form.pinned,
          isPublished: form.isPublished,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to save announcement.");
      setSuccess(data.message || "Announcement saved.");
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save announcement."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: Announcement) {
    if (!window.confirm(`Delete announcement "${item.title}"?`)) return;
    try {
      const res = await fetch("/api/admin/announcements", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed.");
      setSuccess("Announcement deleted.");
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  }

  return (
    <>
      <PageHead
        title="Announcements"
        sub="Publish notices visible to students on their dashboard"
        action={
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 rounded-lg bg-[#064e3b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0b6b50]"
          >
            <Plus size={16} />
            New Announcement
          </button>
        }
      />

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      <Card>
        {loading ? (
          <p className="py-8 text-center text-sm text-[#5d6a66]">
            Loading announcements...
          </p>
        ) : items.length === 0 ? (
          <div className="py-12 text-center">
            <Megaphone size={34} className="mx-auto mb-3 text-[#b8892b]" />
            <p className="font-semibold">No announcements yet</p>
            <p className="mt-1 text-sm text-[#5d6a66] dark:text-[#93a39e]">
              Create an announcement to notify students of upcoming schedules,
              term dates, or reminders.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <article
                key={item.id}
                className="rounded-lg border border-[#dfe4e0] p-4 dark:border-[#26373a]"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {item.pinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                          <Pin size={11} /> Pinned
                        </span>
                      )}
                      <span className="rounded-full bg-[#eaf1ee] px-2.5 py-0.5 text-xs font-semibold text-[#064e3b] dark:bg-[#1b2d2b] dark:text-emerald-400">
                        {item.category
                          ? getCategoryLabel(item.category)
                          : "All Students"}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.isPublished
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {item.isPublished ? "Published" : "Draft"}
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-lg font-semibold">
                      {item.title}
                    </h3>
                  </div>
                  <span className="text-xs text-[#5d6a66] dark:text-[#93a39e]">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="mt-2 whitespace-pre-wrap text-sm text-[#5d6a66] dark:text-[#93a39e]">
                  {item.body}
                </p>

                <div className="mt-3 flex gap-3 border-t border-[#dfe4e0] pt-3 text-xs font-semibold dark:border-[#26373a]">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="text-[#064e3b] hover:underline dark:text-emerald-400"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(item)}
                    className="inline-flex items-center gap-1 text-red-600 hover:underline dark:text-red-400"
                  >
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </Card>

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) setShowForm(false);
          }}
        >
          <div className="w-full max-w-lg rounded-xl border border-[#dfe4e0] bg-white p-5 shadow-xl dark:border-[#26373a] dark:bg-[#152220]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold">
                {editingId ? "Edit Announcement" : "New Announcement"}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2 text-sm dark:border-[#26373a] dark:bg-[#10201d]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Audience
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2 text-sm dark:border-[#26373a] dark:bg-[#10201d]"
                >
                  <option value="">All Students</option>
                  {COURSE_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Message *
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                  className="w-full rounded-lg border border-[#dfe4e0] bg-white px-3 py-2 text-sm dark:border-[#26373a] dark:bg-[#10201d]"
                />
              </div>

              <div className="flex flex-wrap gap-5 text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.pinned}
                    onChange={(e) =>
                      setForm({ ...form, pinned: e.target.checked })
                    }
                  />
                  Pin to top
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) =>
                      setForm({ ...form, isPublished: e.target.checked })
                    }
                  />
                  Published
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-[#dfe4e0] px-4 py-2 text-sm dark:border-[#26373a]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#064e3b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b6b50] disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Announcement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
