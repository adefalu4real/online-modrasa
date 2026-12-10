"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Mail, MailOpen, Trash2 } from "lucide-react";
import { Card, PageHead } from "@/components/dashboard/ui";

type ContactInquiry = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export default function InquiriesPage() {
  const [messages, setMessages] = useState<ContactInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const reload = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/admin/contacts", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Unable to load inquiries.");
        if (!cancelled) {
          setMessages(data.messages ?? []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load inquiries."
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

  async function toggleRead(item: ContactInquiry) {
    try {
      const res = await fetch("/api/admin/contacts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, isRead: !item.isRead }),
      });
      if (!res.ok) throw new Error("Could not update inquiry.");
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    }
  }

  async function deleteInquiry(item: ContactInquiry) {
    if (!window.confirm(`Delete inquiry from ${item.name}?`)) return;
    try {
      const res = await fetch("/api/admin/contacts", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id }),
      });
      if (!res.ok) throw new Error("Could not delete inquiry.");
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  }

  const unreadCount = messages.filter((m) => !m.isRead).length;

  return (
    <>
      <PageHead
        title="Contact Inquiries"
        sub={`${messages.length} total · ${unreadCount} unread`}
      />

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <Card>
        {loading ? (
          <p className="py-8 text-center text-sm text-[#5d6a66]">
            Loading inquiries...
          </p>
        ) : messages.length === 0 ? (
          <div className="py-12 text-center">
            <Mail size={34} className="mx-auto mb-3 text-[#b8892b]" />
            <p className="font-semibold">No contact inquiries yet</p>
            <p className="mt-1 text-sm text-[#5d6a66] dark:text-[#93a39e]">
              Messages submitted via the public Contact Us page will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((item) => (
              <article
                key={item.id}
                className={`rounded-lg border p-4 ${
                  item.isRead
                    ? "border-[#dfe4e0] dark:border-[#26373a]"
                    : "border-[#b8892b] bg-[#fcfaf4] dark:border-[#b8892b]/60 dark:bg-[#1b241f]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      {!item.isRead && (
                        <span className="rounded-full bg-[#b8892b] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                          Unread
                        </span>
                      )}
                      <h3 className="font-semibold">{item.subject}</h3>
                    </div>
                    <p className="mt-1 text-xs text-[#5d6a66] dark:text-[#93a39e]">
                      From: <strong>{item.name}</strong> ({item.email})
                      {item.phone ? ` · ${item.phone}` : ""}
                    </p>
                  </div>

                  <span className="text-xs text-[#5d6a66] dark:text-[#93a39e]">
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm text-[#2c3a35] dark:text-[#d5e0dc]">
                  {item.message}
                </p>

                <div className="mt-3 flex flex-wrap gap-3 border-t border-[#dfe4e0] pt-3 text-xs font-semibold dark:border-[#26373a]">
                  <button
                    type="button"
                    onClick={() => void toggleRead(item)}
                    className="inline-flex items-center gap-1 text-[#064e3b] hover:underline dark:text-emerald-400"
                  >
                    {item.isRead ? (
                      <>
                        <MailOpen size={13} /> Mark as unread
                      </>
                    ) : (
                      <>
                        <Check size={13} /> Mark as read
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteInquiry(item)}
                    className="inline-flex items-center gap-1 text-red-600 hover:underline dark:text-red-400"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
