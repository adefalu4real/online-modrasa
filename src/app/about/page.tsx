import Link from "next/link";
import { ArrowRight, BookOpen, HeartHandshake, ShieldCheck, Users } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata = {
  title: "About Us · Noorul Ilm Online Madrasah",
  description:
    "Learn about Noorul Ilm Online Madrasah, our mission, teaching values, and personalised Islamic education.",
};

const values = [
  {
    icon: BookOpen,
    title: "Authentic Curriculum",
    description:
      "Structured programmes in Quran Studies, Arabic Language, and Islamic Studies designed for steady, meaningful progress.",
  },
  {
    icon: Users,
    title: "Dedicated One-to-One Guidance",
    description:
      "Personalised lessons with qualified male and female tutors tailored to each student's pace and learning goals.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Student Portal",
    description:
      "Each enrolled student receives category-specific matriculation numbers, passport verification, and an official digital Student ID.",
  },
  {
    icon: HeartHandshake,
    title: "Built for Children & Adults",
    description:
      "Supportive guardian involvement for younger learners and flexible scheduling for adult students worldwide.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />

      <main className="bg-[#FAF8F1]">
        <section className="bg-[#064E3B] px-6 py-20 text-white">
          <div className="mx-auto max-w-5xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[3px] text-[#C5A45D]">
              About Online Madrasah
            </p>
            <h1 className="font-serif text-4xl font-bold leading-tight md:text-5xl">
              Bringing Sacred Knowledge Into Every Home
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-[#D6E5DD]">
              Noorul Ilm Online Madrasah provides personalised online learning in
              Quran Studies, Arabic Language, and Islamic Studies. Our mission is
              to make authentic, structured Islamic education accessible through
              attentive teaching and flexible scheduling.
            </p>
          </div>
        </section>

        <section className="px-6 py-20">
          <div className="mx-auto max-w-6xl">
            <div className="mb-12 text-center">
              <p className="mb-3 text-xs font-bold uppercase tracking-[2px] text-[#C5A45D]">
                Our Principles
              </p>
              <h2 className="font-serif text-3xl font-bold text-[#064E3B] md:text-4xl">
                How We Support Every Learner
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {values.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-[#e8e3d7] bg-white p-7 shadow-sm"
                  >
                    <div className="mb-4 inline-flex rounded-xl bg-[#edf5ef] p-3 text-[#064E3B]">
                      <Icon size={24} />
                    </div>
                    <h3 className="font-serif text-xl font-bold text-[#064E3B]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-gray-600">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-14 flex flex-wrap items-center justify-center gap-4">
              <Link href="/courses" className="primary-btn">
                Explore Our Courses
                <ArrowRight size={17} />
              </Link>
              <Link href="/register" className="outline-btn">
                Register as a Student
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
