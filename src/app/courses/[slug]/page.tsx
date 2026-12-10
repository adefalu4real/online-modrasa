import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  GraduationCap,
  Users,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { prisma } from "@/lib/prisma";
import { COURSE_CATEGORIES, getCategoryInfo } from "@/lib/courses";

export function generateStaticParams() {
  return COURSE_CATEGORIES.map((category) => ({ slug: category.slug }));
}

async function CategorySubjects({
  categoryValue,
  categorySlug,
}: {
  categoryValue: "ARABIC_LANGUAGE" | "QURAN_STUDIES" | "ISLAMIC_STUDIES";
  categorySlug: string;
}) {
  await connection();

  const subjects = await prisma.course.findMany({
    where: {
      category: categoryValue,
      status: "ACTIVE",
    },
    orderBy: { name: "asc" },
  });

  if (subjects.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#d7dfd7] bg-white p-10 text-center">
        <BookOpen size={34} className="mx-auto text-[#C5A45D]" />
        <h3 className="mt-4 font-serif text-xl font-bold text-[#064E3B]">
          Subjects Coming Soon
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
          Our administration is preparing the active subjects for this
          programme. Please contact us or check back shortly.
        </p>
        <Link
          href="/contact"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#064E3B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B6B50]"
        >
          Contact Admissions
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {subjects.map((subject) => (
        <article
          key={subject.id}
          className="flex flex-col rounded-2xl border border-[#e8e3d7] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="rounded-full bg-[#edf5ef] px-3 py-1 text-xs font-semibold text-[#064E3B]">
              {subject.level}
            </span>
            <span className="text-sm font-bold text-[#9b7424]">
              {Number(subject.fee) > 0
                ? `$${Number(subject.fee).toLocaleString()}`
                : "Free / Included"}
            </span>
          </div>

          <h3 className="mt-4 font-serif text-xl font-bold text-[#064E3B]">
            {subject.name}
          </h3>

          {subject.description && (
            <p className="mt-2 text-sm leading-6 text-gray-600">
              {subject.description}
            </p>
          )}

          <div className="mt-5 space-y-2 border-t border-[#f0ede3] pt-4 text-xs text-gray-500">
            <p className="flex items-center gap-2">
              <GraduationCap size={15} className="text-[#C5A45D]" />
              Tutor: {subject.tutor || "To be assigned"}
            </p>
            <p className="flex items-center gap-2">
              <Clock size={15} className="text-[#C5A45D]" />
              Duration: {subject.duration || "Flexible schedule"}
            </p>
            <p className="flex items-center gap-2">
              <Users size={15} className="text-[#C5A45D]" />
              Class capacity: {subject.capacity} students
            </p>
          </div>

          <Link
            href={`/register?course=${encodeURIComponent(subject.slug)}&category=${encodeURIComponent(categorySlug)}`}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-[#064E3B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0B6B50]"
          >
            Enrol in {subject.name}
            <ArrowRight size={15} />
          </Link>
        </article>
      ))}
    </div>
  );
}

export default async function CourseCategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const info = getCategoryInfo(slug);

  if (!info) {
    notFound();
  }

  return (
    <>
      <Navbar />

      <main className="bg-[#FAF8F1]">
        <section className="bg-[#064E3B] px-6 py-16 text-white">
          <div className="mx-auto max-w-6xl">
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E3CB91] hover:text-white"
            >
              <ArrowLeft size={15} />
              All Programmes
            </Link>

            <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_0.9fr] lg:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[2px] text-[#C5A45D]">
                  {info.level}
                </p>
                <h1 className="mt-2 font-serif text-4xl font-bold md:text-5xl">
                  {info.label}
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-8 text-[#D6E5DD]">
                  {info.description}
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href={`/register?category=${info.value}`}
                    className="primary-btn !bg-[#C5A45D] !text-[#252A27]"
                  >
                    Enrol in {info.label}
                    <ArrowRight size={17} />
                  </Link>
                  <Link
                    href="/how-it-works"
                    className="outline-btn !border-white/40 !text-white hover:!bg-white/10"
                  >
                    How It Works
                  </Link>
                </div>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/5 p-6">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#E3CB91]">
                  Programme Highlights
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm text-[#D6E5DD]">
                  {info.topics.map((topic) => (
                    <li key={topic} className="flex items-start gap-2.5">
                      <span className="mt-0.5 text-[#C5A45D]">✓</span>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="px-6 py-16">
          <div className="mx-auto max-w-6xl">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[2px] text-[#C5A45D]">
                  Available Subjects
                </p>
                <h2 className="mt-1 font-serif text-3xl font-bold text-[#064E3B]">
                  Active {info.label} Subjects
                </h2>
              </div>
              <Link
                href={`/register?category=${info.value}`}
                className="text-sm font-semibold text-[#064E3B] underline underline-offset-4 hover:text-[#0B6B50]"
              >
                Select multiple subjects during registration →
              </Link>
            </div>

            <Suspense
              fallback={
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="h-64 animate-pulse rounded-2xl bg-white p-6"
                    />
                  ))}
                </div>
              }
            >
              <CategorySubjects
                categoryValue={info.value}
                categorySlug={info.slug}
              />
            </Suspense>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
