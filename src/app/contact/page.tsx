import Link from "next/link";
import { BookOpen, Clock, Mail, ShieldCheck } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ContactForm from "./ContactForm";

export const metadata = {
  title: "Contact Us · Noorul Ilm Online Madrasah",
  description:
    "Contact Noorul Ilm Online Madrasah for enquiries about Quran, Arabic, and Islamic Studies programmes.",
};

export default function ContactPage() {
  return (
    <>
      <Navbar />

      <main className="bg-[#FAF8F1]">
        <section className="bg-[#064E3B] px-6 py-20 text-center text-white">
          <div className="mx-auto max-w-3xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[3px] text-[#C5A45D]">
              Get in Touch
            </p>
            <h1 className="font-serif text-4xl font-bold md:text-5xl">
              Contact Our Madrasah
            </h1>
            <p className="mt-5 text-lg leading-8 text-[#D6E5DD]">
              Whether you are enrolling for yourself or your children, our
              administration team is happy to assist you.
            </p>
          </div>
        </section>

        <section className="px-6 py-16">
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.4fr]">
            <aside className="space-y-5">
              <div className="rounded-2xl border border-[#e8e3d7] bg-white p-6 shadow-sm">
                <div className="mb-3 inline-flex rounded-xl bg-[#edf5ef] p-3 text-[#064E3B]">
                  <Mail size={22} />
                </div>
                <h2 className="font-serif text-xl font-bold text-[#064E3B]">
                  Admissions &amp; Student Support
                </h2>
                <p className="mt-2 text-sm leading-7 text-gray-600">
                  Submit an enquiry using the form and our administrators will
                  review and follow up via email or phone.
                </p>
              </div>

              <div className="rounded-2xl border border-[#e8e3d7] bg-white p-6 shadow-sm">
                <div className="mb-3 inline-flex rounded-xl bg-[#edf5ef] p-3 text-[#064E3B]">
                  <Clock size={22} />
                </div>
                <h3 className="font-serif text-lg font-bold text-[#064E3B]">
                  Flexible Online Scheduling
                </h3>
                <p className="mt-2 text-sm leading-7 text-gray-600">
                  Classes run across multiple time slots Sunday through Thursday
                  with dedicated male and female instructors.
                </p>
              </div>

              <div className="rounded-2xl border border-[#e8e3d7] bg-white p-6 shadow-sm">
                <div className="mb-3 inline-flex rounded-xl bg-[#edf5ef] p-3 text-[#064E3B]">
                  <ShieldCheck size={22} />
                </div>
                <h3 className="font-serif text-lg font-bold text-[#064E3B]">
                  Already Enrolled?
                </h3>
                <p className="mt-2 text-sm leading-7 text-gray-600">
                  Sign in to access your Student Portal, passport verification,
                  class schedule, and digital ID card.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    href="/signin"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#064E3B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B6B50]"
                  >
                    <BookOpen size={14} />
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#C5A45D] px-4 py-2 text-xs font-semibold text-[#064E3B] hover:bg-[#f0ead9]"
                  >
                    Register Now
                  </Link>
                </div>
              </div>
            </aside>

            <ContactForm />
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
