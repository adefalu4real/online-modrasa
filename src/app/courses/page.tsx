import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CoursesHero from "@/components/courses/CoursesHero";
import CourseList from "@/components/courses/CourseList";
import CourseBenefits from "@/components/courses/CourseBenefits";

export const metadata = {
  title: "Our Courses · Noorul Ilm Online Madrasah",
  description:
    "Explore Arabic Language, Quran Studies, and Islamic Studies programmes at Noorul Ilm Online Madrasah.",
};

export default function CoursesPage() {
  return (
    <>
      <Navbar />
      <main>
        <CoursesHero />
        <CourseList />
        <CourseBenefits />
      </main>
      <Footer />
    </>
  );
}
