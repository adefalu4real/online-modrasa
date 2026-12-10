import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  IdCard,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata = {
  title: "How It Works · Noorul Ilm Online Madrasah",
  description:
    "See how to register, choose your subjects and preferred tutor, verify your student ID, and start online lessons.",
};

const journeySteps = [
  {
    number: "01",
    icon: UserPlus,
    title: "Create Your Student Account",
    description:
      "Complete the online registration form with your details, guardian contact information, and password.",
  },
  {
    number: "02",
    icon: BookOpen,
    title: "Choose Category & Subjects",
    description:
      "Select Arabic Language, Quran Studies, or Islamic Studies, pick one or more active subjects, and verify your email to receive your matriculation number.",
  },
  {
    number: "03",
    icon: Users,
    title: "Indicate Lecturer Preference",
    description:
      "Choose a male tutor, female tutor, or no preference so the Madrasah can match you appropriately.",
  },
  {
    number: "04",
    icon: IdCard,
    title: "Verify Passport & Unlock Student ID",
    description:
      "Upload a passport photograph in your Student Portal. Once approved by an administrator, download your official digital Student ID card.",
  },
  {
    number: "05",
    icon: CalendarCheck,
    title: "Attend Classes & Track Progress",
    description:
      "View your weekly class schedule, join online sessions, stay informed with Madrasah announcements, and monitor your syllabus progress.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <Navbar />

      <main className="bg-[#FAF8F1]">
        <section className="bg-[#064E3B] px-6 py-20 text-center text-white">
          <div className="mx-auto max-w-4xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[3px] text-[#C5A45D]">
              Simple Learning Journey
            </p>
            <h1 className="font-serif text-4xl font-bold md:text-5xl">
              How Noorul Ilm Online Madrasah Works
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[#D6E5DD]">
              From enrolment to live online lessons and student verification,
              getting started takes just a few clear steps.
            </p>
          </div>
        </section>

        <section className="px-6 py-20">
          <div className="mx-auto max-w-5xl space-y-6">
            {journeySteps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.number}
                  className="flex flex-col gap-5 rounded-2xl border border-[#e8e3d7] bg-white p-7 shadow-sm sm:flex-row sm:items-start"
                >
                  <div className="flex shrink-0 items-center gap-4">
                    <span className="font-serif text-3xl font-bold text-[#C5A45D]">
                      {step.number}
                    </span>
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#edf5ef] text-[#064E3B]">
                      <Icon size={24} />
                    </div>
                  </div>

                  <div>
                    <h2 className="font-serif text-2xl font-bold text-[#064E3B]">
                      {step.title}
                    </h2>
                    <p className="mt-2 text-sm leading-7 text-gray-600">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mx-auto mt-14 max-w-5xl rounded-2xl border border-[#dce6df] bg-white p-8 shadow-sm">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C5A45D]">
                  <ShieldCheck size={16} />
                  Ready to Begin?
                </div>
                <h2 className="mt-2 font-serif text-2xl font-bold text-[#064E3B]">
                  Start Your Enrolment Today
                </h2>
                <ul className="mt-3 space-y-1.5 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-[#064E3B]" />
                    Category-based matriculation number issued on verification
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-[#064E3B]" />
                    Dedicated student portal for ID card, schedule, and updates
                  </li>
                </ul>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link href="/courses" className="outline-btn">
                  Browse Courses
                </Link>
                <Link href="/register" className="primary-btn">
                  Register Now
                  <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
