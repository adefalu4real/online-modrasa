
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, GraduationCap } from "lucide-react";

export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8f2] px-4 py-12">
      <div className="w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-[#26352d]/5">
        <section className="bg-[#173e31] px-6 py-10 text-center text-white sm:px-12">
          <Link href="/" className="inline-flex flex-col items-center">
            <Image
              src="/images/noorul-ilm-logo.png"
              alt="Noorul Ilm Online Madrasah logo"
              width={90}
              height={90}
              priority
              className="h-20 w-20 rounded-full object-contain"
            />
            <h1 className="mt-4 text-2xl font-bold">
              Noorul Ilm
            </h1>
            <p className="mt-1 text-xs text-[#d6b56d]">
              Online Madrasah · نور العلم
            </p>
          </Link>

          <h2 className="mt-8 text-3xl font-bold sm:text-4xl">
            Welcome Back
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-white/70">
            Choose your portal to continue your journey with
            Noorul Ilm Online Madrasah.
          </p>
        </section>

        <section className="px-6 py-10 sm:px-12">
          <div className="grid gap-6 md:grid-cols-2">
            <Link
              href="/student/login"
              className="group rounded-2xl border border-[#e5e9df] p-7 transition hover:-translate-y-1 hover:border-[#668c62] hover:shadow-lg"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf4e9] text-[#24543e]">
                <GraduationCap size={30} />
              </div>

              <h3 className="mt-6 text-xl font-bold text-[#26352d]">
                Student Portal
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#7c847c]">
                Access your courses, learning progress, profile,
                student ID card and announcements.
              </p>

              <div className="mt-7 flex items-center gap-2 text-sm font-bold text-[#24543e]">
                Student Sign In
                <ArrowRight
                  size={17}
                  className="transition group-hover:translate-x-1"
                />
              </div>
            </Link>

            <Link
              href="/admin/login"
              className="group rounded-2xl border border-[#e5e9df] p-7 transition hover:-translate-y-1 hover:border-[#c5a45d] hover:shadow-lg"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f8f2e5] text-[#a78642]">
                <ShieldCheck size={30} />
              </div>

              <h3 className="mt-6 text-xl font-bold text-[#26352d]">
                Admin Portal
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#7c847c]">
                Manage students, courses, registrations, passports
                and other madrasah operations.
              </p>

              <div className="mt-7 flex items-center gap-2 text-sm font-bold text-[#a78642]">
                Admin Sign In
                <ArrowRight
                  size={17}
                  className="transition group-hover:translate-x-1"
                />
              </div>
            </Link>
          </div>

          <div className="mt-9 text-center">
            <p className="text-sm text-[#7c847c]">
              New to Noorul Ilm?{" "}
              <Link
                href="/register"
                className="font-bold text-[#668c62] hover:text-[#173e31]"
              >
                Create a student account
              </Link>
            </p>
          </div>
        </section>

        <footer className="border-t border-[#edf0e9] px-6 py-5 text-center">
          <p className="text-xs text-[#a0a69e]">
            © 2026 Noorul Ilm Online Madrasah. All rights reserved.
          </p>
        </footer>
      </div>
    </main>
  );
}
