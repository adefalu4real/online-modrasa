
import Link from "next/link";
import Image from "next/image";

export default function StudentPortal() {
  return (
    <section className="bg-[#FAF8F1] px-6 py-20">
      <div className="mx-auto max-w-5xl">
        <div className="overflow-hidden rounded-3xl bg-[#064E3B] px-6 py-12 text-center shadow-xl sm:px-12">
          <Image
            src="/images/noorul-ilm-logo.png"
            alt="Noorul Ilm Online Madrasah"
            width={90}
            height={90}
            className="mx-auto mb-6 rounded-full object-contain"
          />

          <p className="mb-3 text-sm font-semibold uppercase tracking-[3px] text-[#C5A45D]">
            Your Learning Journey Continues
          </p>

          <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl">
            Welcome to Your Student Portal
          </h2>

          <p className="mx-auto mb-8 max-w-2xl text-sm leading-7 text-white/80 sm:text-base">
            Access your courses, monitor your learning progress, view
            announcements, and stay connected with your tutors.
          </p>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/student/login"
              className="inline-flex w-full items-center justify-center rounded-full bg-[#C5A45D] px-8 py-3.5 text-sm font-bold text-[#173e31] transition hover:bg-[#d8b96f] sm:w-auto"
            >
              Access Student Portal
            </Link>

            <Link
              href="/register"
              className="inline-flex w-full items-center justify-center rounded-full border border-white/60 px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10 sm:w-auto"
            >
              New Student? Register Now
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
