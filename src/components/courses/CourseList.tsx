
import Link from "next/link";
import {
  Languages,
  BookOpen,
  GraduationCap,
  ArrowRight,
} from "lucide-react";

const courses = [
  {
    title: "Arabic Language",
    level: "Beginner to Advanced",
    description:
      "Develop your Arabic language skills, from recognising letters to reading, writing and communicating confidently.",
    topics: [
      "Arabic alphabet and pronunciation",
      "Reading and writing",
      "Arabic grammar",
      "Vocabulary development",
      "Speaking and conversation",
    ],
    icon: Languages,
    slug: "arabic-language",
    number: "01",
  },
  {
    title: "Quran Studies",
    level: "All Learning Levels",
    description:
      "Improve your relationship with the Quran through guided recitation, Tajweed, memorisation and revision.",
    topics: [
      "Quran reading",
      "Tajweed rules",
      "Quran memorisation",
      "Recitation improvement",
      "Memorisation revision",
    ],
    icon: BookOpen,
    slug: "quran-studies",
    number: "02",
  },
  {
    title: "Islamic Studies",
    level: "Children and Adults",
    description:
      "Build a sound foundation in Islamic knowledge and learn how to apply Islamic teachings in everyday life.",
    topics: [
      "Aqeedah (Islamic Creed)",
      "Fiqh (Islamic Jurisprudence)",
      "Seerah (Prophet's Biography)",
      "Islamic manners and character",
      "Daily supplications",
    ],
    icon: GraduationCap,
    slug: "islamic-studies",
    number: "03",
  },
];

export default function CourseList() {
  return (
    <section className="bg-[#FAF8F1] px-6 py-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <p className="mb-3 font-semibold uppercase tracking-[2px] text-[#C5A45D]">
            Our Learning Programmes
          </p>

          <h2 className="text-3xl font-bold text-[#064E3B] md:text-4xl">
            Choose What You Want to Learn
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-gray-600">
            Explore our programmes and choose the learning path
            that matches your goals.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const Icon = course.icon;

            return (
              <article
                key={course.slug}
                className="flex flex-col rounded-2xl border border-[#e8e3d7] bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <div className="mb-6 flex items-center justify-between">
                  <div className="rounded-xl bg-[#064E3B]/10 p-4 text-[#064E3B]">
                    <Icon size={30} />
                  </div>

                  <span className="text-3xl font-bold text-[#C5A45D]/50">
                    {course.number}
                  </span>
                </div>

                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#C5A45D]">
                  {course.level}
                </p>

                <h3 className="mb-4 text-2xl font-bold text-[#064E3B]">
                  {course.title}
                </h3>

                <p className="mb-6 leading-7 text-gray-600">
                  {course.description}
                </p>

                <div className="mb-7">
                  <h4 className="mb-3 font-semibold text-[#252A27]">
                    What you will learn:
                  </h4>

                  <ul className="space-y-3">
                    {course.topics.map((topic) => (
                      <li
                        key={topic}
                        className="flex items-start gap-2 text-sm text-gray-600"
                      >
                        <span className="mt-1 text-[#C5A45D]">✓</span>
                        {topic}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-auto flex flex-col gap-3">
                  <Link
                    href={`/courses/${course.slug}`}
                    className="flex items-center justify-center gap-2 rounded-lg border border-[#064E3B] py-3 font-semibold text-[#064E3B] transition hover:bg-[#064E3B] hover:text-white"
                  >
                    Explore Course <ArrowRight size={18} />
                  </Link>

                  <Link
                    href={`/register?course=${course.slug}`}
                    className="rounded-lg bg-[#064E3B] py-3 text-center font-semibold text-white transition hover:bg-[#0B6B50]"
                  >
                    Enrol Now
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
