"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, KeyRound, Loader2, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  initialPhone: string;
  initialGuardianName: string;
  initialGuardianPhone: string;
  initialGuardianEmail: string;
  initialLecturerGender: "MALE" | "FEMALE" | "NO_PREFERENCE";
  initialNotes: string;
};

const inputClass =
  "mt-1.5 w-full rounded-xl border border-gray-200 bg-[#fafbf9] px-3.5 py-2.5 text-sm text-[#173e31] outline-none focus:border-[#173e31] focus:bg-white";

export default function StudentSettings({
  initialPhone,
  initialGuardianName,
  initialGuardianPhone,
  initialGuardianEmail,
  initialLecturerGender,
  initialNotes,
}: Props) {
  const router = useRouter();

  const [phone, setPhone] = useState(initialPhone);
  const [guardianName, setGuardianName] = useState(initialGuardianName);
  const [guardianPhone, setGuardianPhone] = useState(initialGuardianPhone);
  const [guardianEmail, setGuardianEmail] = useState(initialGuardianEmail);
  const [lecturerGender, setLecturerGender] = useState(initialLecturerGender);
  const [notes, setNotes] = useState(initialNotes);

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  async function handleSaveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMessage("");
    setProfileError("");

    try {
      const response = await fetch("/api/student/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          guardianName,
          guardianPhone,
          guardianEmail,
          lecturerGender,
          notes,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not save settings.");
      }

      setProfileMessage(data.message || "Settings saved successfully.");
      router.refresh();
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : "Could not save settings."
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPasswordMessage("");
    setPasswordError("");

    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        throw error;
      }

      setPasswordMessage("Password updated successfully.");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(
        err instanceof Error ? err.message : "Unable to update password."
      );
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
      >
        <h3 className="text-lg font-bold text-[#173e31]">
          Contact &amp; Learning Preferences
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Keep your phone number, guardian details, and tutor preference up to
          date.
        </p>

        {profileError && (
          <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {profileError}
          </p>
        )}
        {profileMessage && (
          <p className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
            <CheckCircle2 size={16} />
            {profileMessage}
          </p>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500">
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
            <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500">
              Lecturer Preference
            </label>
            <select
              value={lecturerGender}
              onChange={(e) =>
                setLecturerGender(
                  e.target.value as "MALE" | "FEMALE" | "NO_PREFERENCE"
                )
              }
              className={inputClass}
            >
              <option value="NO_PREFERENCE">No Preference</option>
              <option value="MALE">Male Lecturer</option>
              <option value="FEMALE">Female Lecturer</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500">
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
            <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500">
              Guardian Phone *
            </label>
            <input
              required
              value={guardianPhone}
              onChange={(e) => setGuardianPhone(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500">
              Guardian Email (Optional)
            </label>
            <input
              type="email"
              value={guardianEmail}
              onChange={(e) => setGuardianEmail(e.target.value)}
              placeholder="guardian@example.com"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500">
              Schedule / Learning Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Preferred study hours or notes for your tutor..."
              className={inputClass}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingProfile}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#173e31] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#245943] disabled:opacity-60"
        >
          {savingProfile ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save size={16} />
              Save Settings
            </>
          )}
        </button>
      </form>

      <form
        onSubmit={handleChangePassword}
        className="h-fit rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
      >
        <h3 className="text-lg font-bold text-[#173e31]">Account Security</h3>
        <p className="mt-1 text-sm text-gray-500">
          Update your Student Portal password.
        </p>

        {passwordError && (
          <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {passwordError}
          </p>
        )}
        {passwordMessage && (
          <p className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
            <CheckCircle2 size={16} />
            {passwordMessage}
          </p>
        )}

        <div className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className={inputClass}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingPassword}
          className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#173e31] px-5 py-2.5 text-sm font-semibold text-[#173e31] transition hover:bg-[#173e31] hover:text-white disabled:opacity-60"
        >
          {savingPassword ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Updating...
            </>
          ) : (
            <>
              <KeyRound size={16} />
              Update Password
            </>
          )}
        </button>
      </form>
    </div>
  );
}
