
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type PassportStatus =
  | "NOT_SUBMITTED"
  | "PENDING"
  | "APPROVED"
  | "REJECTED";

type Props = {
  status: PassportStatus;
  reviewNote: string | null;
};

export default function PassportUpload({ status, reviewNote }: Props) {
  const router = useRouter();

  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Create a preview URL only when the selected file changes.
  const previewUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : ""),
    [file]
  );

  // Release the preview URL when it changes or the component unmounts.
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const statusStyles: Record<PassportStatus, string> = {
    NOT_SUBMITTED: "bg-gray-100 text-gray-700",
    PENDING: "bg-amber-100 text-amber-800",
    APPROVED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
  };

  const statusLabels: Record<PassportStatus, string> = {
    NOT_SUBMITTED: "Not submitted",
    PENDING: "Awaiting review",
    APPROVED: "Approved",
    REJECTED: "Rejected",
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!file) {
      setError("Please select a passport photograph.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("passport", file);

      const response = await fetch("/api/student/passport", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Upload failed.");
      }

      setFile(null);
      setMessage(result.message || "Passport submitted successfully.");

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      {/* Heading and status */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-bold text-[#173e31]">
            Passport Photograph
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Submit a clear passport photograph for your student ID card.
          </p>
        </div>

        <span
          className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status]}`}
        >
          {statusLabels[status]}
        </span>
      </div>

      {/* Approved status */}
      {status === "APPROVED" && (
        <div className="mt-5 rounded-xl bg-green-50 p-4">
          <p className="font-semibold text-green-800">
            Your passport photograph has been approved.
          </p>

          <p className="mt-1 text-sm text-green-700">
            You can now proceed to the Student ID Card section.
          </p>
        </div>
      )}

      {/* Pending status */}
      {status === "PENDING" && (
        <div className="mt-5 rounded-xl bg-amber-50 p-4">
          <p className="font-semibold text-amber-800">
            Your photograph is awaiting administrator review.
          </p>

          <p className="mt-1 text-sm text-amber-700">
            Please wait for approval before generating your ID card.
          </p>
        </div>
      )}

      {/* Rejected status */}
      {status === "REJECTED" && (
        <div className="mt-5 rounded-xl bg-red-50 p-4">
          <p className="font-semibold text-red-800">
            Your photograph was not approved.
          </p>

          {reviewNote && (
            <p className="mt-2 text-sm text-red-700">
              Reason: {reviewNote}
            </p>
          )}

          <p className="mt-2 text-sm text-red-700">
            Please submit a new photograph.
          </p>
        </div>
      )}

      {/* Upload form */}
      {(status === "NOT_SUBMITTED" || status === "REJECTED") && (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="passport"
              className="mb-2 block text-sm font-medium text-[#173e31]"
            >
              Choose passport photograph
            </label>

            <input
              id="passport"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                setFile(event.target.files?.[0] ?? null);
                setError("");
                setMessage("");
              }}
              className="block w-full rounded-xl border border-gray-200 p-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-[#edf4ef] file:px-4 file:py-2 file:font-semibold file:text-[#173e31]"
            />

            <p className="mt-2 text-xs text-gray-500">
              JPG, PNG or WebP. Maximum file size: 2 MB.
            </p>
          </div>

          {/* Image preview */}
          {previewUrl && (
            <div>
              <p className="mb-2 text-sm font-medium text-gray-600">
                Photograph preview
              </p>

              <img
                src={previewUrl}
                alt="Selected passport photograph preview"
                className="h-36 w-32 rounded-xl border border-gray-200 object-cover"
              />
            </div>
          )}

          {/* Error message */}
          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {/* Success message */}
          {message && (
            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={!file || loading}
            className="rounded-xl bg-[#173e31] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#245943] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Uploading..." : "Submit Passport Photograph"}
          </button>
        </form>
      )}
    </div>
  );
}
