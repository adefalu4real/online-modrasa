
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

import Hero from "@/components/home/Hero";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import Courses from "@/components/home/Courses";
import HowItWorks from "@/components/home/HowItWorks";
import Tutors from "@/components/home/Tutors";
import Testimonials from "@/components/home/Testimonials";
import FAQ from "@/components/home/FAQ";
import CTA from "@/components/home/CTA";
import StudentPortal from "@/components/home/StudentPortal";

export default function Home() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />
        <WhyChooseUs />
        <Courses />
        <HowItWorks />
        <Tutors />
        <Testimonials />
        <FAQ />
        <StudentPortal/>
        <CTA />
      </main>

      <Footer />
    </>
  );
}
