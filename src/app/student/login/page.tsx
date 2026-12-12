
"use client";

import { Suspense, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  Loader2,
  GraduationCap,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const queryErrorMap: Record<string, string> = {
  missing_code:
    "The verification link is missing a code. Please try signing in or request a new link.",
  verification_failed:
    "Email verification failed or expired. Please try again.",
  user_not_found: "We could not find your user account.",
  not_student:
    "This is an administrator account. Please use the Admin Login portal.",
};

function StudentLoginContent() {
  const searchParams = useSearchParams();
  const supabase = createClient();

  const isRegistered = searchParams.get("registered") === "1";
  const queryError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    queryError ? queryErrorMap[queryError] ?? "" : ""
  );
  const [message, setMessage] = useState(
    isRegistered
      ? "Email verified! You can now sign in to your Student Portal."
      : ""
  );

  const inputClass =
    "w-full rounded-xl border border-[#e4e5dc] bg-white py-3 pl-11 pr-4 text-sm text-[#26352d] outline-none transition focus:border-[#668c62] focus:ring-2 focus:ring-[#668c62]/10";

  async function handleSignIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }

      if (!data.session) {
        setError(
          "Login succeeded but no session was created. Please try again."
        );
        setLoading(false);
        return;
      }

      // Server-side redirect verifies student portal access.
      window.location.href = "/auth/redirect?portal=student";
    } catch (error) {
      console.error("Student sign-in error:", error);
      setError("Unable to sign in. Please try again.");
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Enter your email address first.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        {
          redirectTo: `${window.location.origin}/auth/reset-password`,
        }
      );

      if (error) {
        setError(error.message);
      } else {
        setMessage(
          "Password reset instructions have been sent to your email."
        );
      }
    } catch {
      setError("Unable to send the reset email. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f8f2] px-4 py-10 sm:px-6">
      <div className="mx-auto grid min-h-[650px] max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-[#26352d]/5 lg:grid-cols-2">

        {/* Branding section */}
        <section className="relative flex flex-col justify-between overflow-hidden bg-[#173e31] p-8 text-white sm:p-12">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full border border-white/10" />

          <Link href="/" className="relative flex items-center gap-3">
            <Image
              src="/images/noorul-ilm-logo.png"
              alt="Noorul Ilm Online Madrasah logo"
              width={72}
              height={72}
              priority
              className="h-16 w-16 rounded-full object-contain"
            />

            <div>
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                Noorul Ilm
              </h1>
              <p className="text-xs text-[#d6b56d]">
                Online Madrasah · نور العلم
              </p>
            </div>
          </Link>

          <div className="relative my-16">
            <span className="mb-5 inline-block rounded-full border border-white/20 px-4 py-2 text-xs text-[#e6d19e]">
              STUDENT LEARNING PORTAL
            </span>

            <h2 className="max-w-md text-4xl font-bold leading-tight sm:text-5xl">
              Knowledge is a light that guides the heart.
            </h2>

            <p className="mt-6 max-w-sm text-sm leading-7 text-white/70">
              Continue your Islamic learning journey with structured lessons,
              dedicated tutors and a supportive learning environment.
            </p>
          </div>

          <p className="relative text-xs text-white/50">
            © 2026 Noorul Ilm Online Madrasah. All rights reserved.
          </p>
        </section>

        {/* Login form */}
        <section className="flex items-center justify-center px-6 py-12 sm:px-12">
          <div className="w-full max-w-md">

            <div className="mb-9">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#f5f0e3] text-[#a78642]">
                <GraduationCap size={25} />
              </div>

              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#a78642]">
                Welcome Back
              </p>

              <h2 className="text-3xl font-bold text-[#26352d]">
                Student Sign In
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#7c847c]">
                Sign in to continue your learning journey.
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {message && (
              <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                {message}
              </div>
            )}

            <form onSubmit={handleSignIn} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-[#34453a]"
                >
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#89938a]"
                  />

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    autoComplete="email"
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-[#34453a]"
                  >
                    Password
                  </label>

                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    disabled={loading}
                    className="text-xs font-semibold text-[#668c62] hover:text-[#173e31]"
                  >
                    Forgot password?
                  </button>
                </div>

                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#89938a]"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className={`${inputClass} pr-12`}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#89938a] hover:text-[#34453a]"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#24543e] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-[#24543e]/15 transition hover:bg-[#173e31] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Please wait...
                  </>
                ) : (
                  <>
                    Sign In to Student Portal
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <div className="my-8 flex items-center gap-4">
              <div className="h-px flex-1 bg-[#e9ebe4]" />
              <span className="text-xs text-[#a0a69e]">NEW STUDENT?</span>
              <div className="h-px flex-1 bg-[#e9ebe4]" />
            </div>

            <p className="text-center text-sm text-[#7c847c]">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-bold text-[#668c62] hover:text-[#173e31]"
              >
                Create an account
              </Link>
            </p>

            <p className="mt-5 text-center text-sm text-[#7c847c]">
              Are you an administrator?{" "}
              <Link
                href="/admin/login"
                className="font-bold text-[#668c62] hover:text-[#173e31]"
              >
                Admin Login
              </Link>
            </p>

            <p className="mt-8 text-center text-xs text-[#a0a69e]">
              By signing in, you agree to use this platform responsibly.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function StudentLoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#f7f8f2]">
          <p className="text-sm text-[#173e31]">Loading student login...</p>
        </main>
      }
    >
      <StudentLoginContent />
    </Suspense>
  );
}
