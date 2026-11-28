
"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

type PassportStatus = "PENDING" | "APPROVED" | "REJECTED";

type Submission = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  course: string;
  matricNumber: string | null;
  passportStatus: PassportStatus;
  passportReviewNote: string | null;
  createdAt: string;
  updatedAt: string;
  passportUrl: string | null;
};

const statusStyles: Record<PassportStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  APPROVED: "bg-emerald-100 text-emerald-800",
  REJECTED: "bg-red-100 text-red-800",
};

// Fetch passport submissions from the admin API.
async function fetchPassportSubmissions(): Promise<Submission[]> {
  const response = await fetch("/api/admin/passports", {
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error || "Could not load passport submissions."
    );
  }

  return result.submissions ?? [];
}

export default function PassportsPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");

  // Initial loading.
  useEffect(() => {
    let cancelled = false;

    async function loadInitialSubmissions() {
      try {
        const data = await fetchPassportSubmissions();

        if (!cancelled) {
          setSubmissions(data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load passport submissions."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadInitialSubmissions();

    return () => {
      cancelled = true;
    };
  }, []);

  // Refresh submissions when requested.
  const loadSubmissions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await fetchPassportSubmissions();

      setSubmissions(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading submissions."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Approve or reject a passport.
  async function reviewPassport(
    studentId: string,
    action: "APPROVE" | "REJECT"
  ) {
    const reviewNote = reviewNotes[studentId]?.trim() ?? "";

    if (action === "REJECT" && !reviewNote) {
      setError("Please enter a reason before rejecting this passport.");
      return;
    }

    const confirmation =
      action === "APPROVE"
        ? "Are you sure you want to approve this passport?"
        : "Are you sure you want to reject this passport?";

    if (!window.confirm(confirmation)) {
      return;
    }

    try {
      setActionLoading(studentId);
      setError("");
      setMessage("");

      const response = await fetch("/api/admin/passports/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          studentId,
          action,
          reviewNote,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Passport review failed.");
      }

      setMessage(result.message || "Passport review completed.");

      setReviewNotes((previous) => ({
        ...previous,
        [studentId]: "",
      }));

      await loadSubmissions();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not review passport."
      );
    } finally {
      setActionLoading(null);
    }
  }

  const pendingCount = submissions.filter(
    (item) => item.passportStatus === "PENDING"
  ).length;

  const approvedCount = submissions.filter(
    (item) => item.passportStatus === "APPROVED"
  ).length;

  const rejectedCount = submissions.filter(
    (item) => item.passportStatus === "REJECTED"
  ).length;

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#edf4ef] p-1">
            <Image
              src="/images/noorul-ilm-logo.png"
              alt="Noorul Ilm logo"
              width={56}
              height={56}
              className="h-full w-full object-contain"
            />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#a78642]">
              Noorul Ilm Online Madrasah
            </p>

            <h1 className="text-2xl font-bold text-[#173e31]">
              Passport Verification
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Review and manage student passport photographs.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadSubmissions()}
          disabled={loading}
          className="rounded-lg border border-[#d9e3dc] bg-white px-4 py-2.5 text-sm font-semibold text-[#173e31] transition hover:bg-[#edf4ef] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh submissions"}
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Pending Review"
          value={pendingCount}
          color="text-amber-700"
          background="bg-amber-50"
        />

        <SummaryCard
          label="Approved"
          value={approvedCount}
          color="text-emerald-700"
          background="bg-emerald-50"
        />

        <SummaryCard
          label="Rejected"
          value={rejectedCount}
          color="text-red-700"
          background="bg-red-50"
        />
      </div>

      {/* Notifications */}
      {message && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Student submissions */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#173e31]">
            Student Submissions
          </h2>

          <span className="rounded-full bg-[#edf4ef] px-3 py-1 text-xs font-semibold text-[#173e31]">
            {submissions.length} students
          </span>
        </div>

        {loading ? (
          <div className="rounded-xl border border-[#e5e9e4] bg-white p-12 text-center">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[#dce8df] border-t-[#173e31]" />

            <p className="text-sm text-gray-500">
              Loading passport submissions...
            </p>
          </div>
        ) : submissions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#cbd8ce] bg-white px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#edf4ef] text-2xl">
              📷
            </div>

            <h3 className="font-semibold text-[#173e31]">
              No passport submissions yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Student passport photographs will appear here once submitted.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {submissions.map((student) => {
              const isReviewing = actionLoading === student.id;

              return (
                <article
                  key={student.id}
                  className="overflow-hidden rounded-xl border border-[#e3e9e3] bg-white shadow-sm"
                >
                  <div className="grid gap-6 p-5 md:grid-cols-[180px_1fr] md:p-6">
                    {/* Passport photograph */}
                    <div className="flex flex-col items-center">
                      <div className="flex h-52 w-40 items-center justify-center overflow-hidden rounded-lg border border-[#e3e9e3] bg-[#f5f7f3]">
                        {student.passportUrl ? (
                          <Image
                            src={student.passportUrl}
                            alt={`${student.fullName} passport photograph`}
                            width={320}
                            height={416}
                            unoptimized
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="px-3 text-center text-sm text-gray-400">
                            Photo preview unavailable
                          </div>
                        )}
                      </div>

                      <p className="mt-2 text-xs text-gray-400">
                        Passport photograph
                      </p>
                    </div>

                    {/* Student information */}
                    <div className="min-w-0">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-[#173e31]">
                            {student.fullName}
                          </h3>

                          <p className="mt-1 break-all text-sm text-gray-500">
                            {student.email}
                          </p>
                        </div>

                        <span
                          className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[student.passportStatus]}`}
                        >
                          {student.passportStatus}
                        </span>
                      </div>

                      {/* Student details */}
                      <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <StudentDetail
                          label="Matric Number"
                          value={student.matricNumber || "Not assigned"}
                        />

                        <StudentDetail
                          label="Course"
                          value={student.course}
                        />

                        <StudentDetail
                          label="Phone Number"
                          value={student.phone || "Not provided"}
                        />

                        <StudentDetail
                          label="Last Updated"
                          value={new Date(
                            student.updatedAt
                          ).toLocaleDateString()}
                        />
                      </div>

                      {/* Rejection note */}
                      {student.passportReviewNote && (
                        <div className="mt-5 rounded-lg bg-red-50 p-3">
                          <p className="text-xs font-semibold text-red-800">
                            Previous rejection reason
                          </p>

                          <p className="mt-1 text-sm text-red-700">
                            {student.passportReviewNote}
                          </p>
                        </div>
                      )}

                      {/* Approval and rejection controls */}
                      {(student.passportStatus === "PENDING" ||
                        student.passportStatus === "REJECTED") && (
                        <div className="mt-6 border-t border-[#edf0eb] pt-5">
                          <label
                            htmlFor={`review-${student.id}`}
                            className="mb-2 block text-sm font-semibold text-[#173e31]"
                          >
                            Rejection reason

                            <span className="ml-1 font-normal text-gray-400">
                              (required only when rejecting)
                            </span>
                          </label>

                          <textarea
                            id={`review-${student.id}`}
                            rows={2}
                            value={reviewNotes[student.id] ?? ""}
                            onChange={(event) =>
                              setReviewNotes((previous) => ({
                                ...previous,
                                [student.id]: event.target.value,
                              }))
                            }
                            placeholder="Explain why this photograph is not acceptable..."
                            className="w-full resize-y rounded-lg border border-[#dce4dc] bg-white p-3 text-sm text-gray-700 outline-none transition focus:border-[#a78642] focus:ring-2 focus:ring-[#a78642]/20"
                          />

                          <div className="mt-4 flex flex-wrap gap-3">
                            <button
                              type="button"
                              disabled={isReviewing}
                              onClick={() =>
                                void reviewPassport(student.id, "APPROVE")
                              }
                              className="rounded-lg bg-[#173e31] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#245b45] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isReviewing
                                ? "Processing..."
                                : "Approve Passport"}
                            </button>

                            <button
                              type="button"
                              disabled={isReviewing}
                              onClick={() =>
                                void reviewPassport(student.id, "REJECT")
                              }
                              className="rounded-lg border border-red-200 bg-white px-5 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Reject Passport
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Approved status */}
                      {student.passportStatus === "APPROVED" && (
                        <div className="mt-5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
                          This passport has been approved. The student can
                          now proceed with student ID card generation.
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <p className="border-t border-[#e5e9e4] pt-5 text-center text-xs text-gray-400">
        Noorul Ilm Online Madrasah · Passport Verification
      </p>
    </div>
  );
}

// Summary card component.
function SummaryCard({
  label,
  value,
  color,
  background,
}: {
  label: string;
  value: number;
  color: string;
  background: string;
}) {
  return (
    <div className="rounded-xl border border-[#e5e9e4] bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>

      <p
        className={`mt-2 w-fit rounded-lg px-3 py-1 text-3xl font-bold ${color} ${background}`}
      >
        {value}
      </p>
    </div>
  );
}

// Student detail component.
function StudentDetail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-medium text-gray-700">
        {value}
      </p>
    </div>
  );
}
