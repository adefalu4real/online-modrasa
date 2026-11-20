
import { BookOpen } from "lucide-react";

export default function CoursesHero() {
  return (
    <section className="bg-[#064E3B] px-6 py-20 text-center text-white">
      <div className="mx-auto max-w-4xl">
        <div className="mb-5 flex justify-center">
          <span className="rounded-full bg-white/10 p-4">
            <BookOpen size={36} className="text-[#C5A45D]" />
          </span>
        </div>

        <p className="mb-4 text-sm font-semibold uppercase tracking-[3px] text-[#C5A45D]">
          Discover Your Learning Path
        </p>

        <h1 className="mb-6 text-4xl font-bold md:text-6xl">
          Explore Our Courses
        </h1>

        <p className="mx-auto max-w-2xl text-lg leading-8 text-gray-200">
          Develop your knowledge and strengthen your understanding
          of Islam through personalised one-to-one online lessons.
        </p>
      </div>
    </section>
  );
}
