
import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap } from "lucide-react";

export default function Hero() {
  return (
    <section className="hero">
      <div className="container hero-grid">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#C5A45D]/50 px-4 py-2 text-xs font-semibold tracking-wide text-[#E3CB91]">
            <BookOpen size={15} />
            PERSONALised ISLAMIC EDUCATION
          </span>

          <h1>
            Learn Islam.
            <br />
            Strengthen Your <span>Faith.</span>
            <br />
            Grow Your Knowledge.
          </h1>

          <p>
            Discover the beauty of the Quran, Arabic language and
            Islamic studies through personalized one-to-one online
            lessons with qualified tutors.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/courses" className="primary-btn !bg-[#C5A45D] !text-[#252A27]">
              Explore Our Courses
              <ArrowRight size={18} />
            </Link>

            <Link
              href="/register"
              className="outline-btn !border-white !text-white hover:!bg-white hover:!text-[#064E3B]"
            >
              Register Now
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap gap-6 text-sm text-[#D6E5DD]">
            <span className="flex items-center gap-2">
              <GraduationCap size={19} className="text-[#C5A45D]" />
              For children and adults
            </span>

            <span className="flex items-center gap-2">
              <BookOpen size={19} className="text-[#C5A45D]" />
              Private one-to-one lessons
            </span>
          </div>
        </div>

        <div className="hero-image" role="img" aria-label="Islamic Quran study setting" />
      </div>
    </section>
  );
}
