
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
    description:
      "Build your confidence in understanding, reading, writing and speaking the Arabic language.",
    icon: Languages,
    topics: [
      "Arabic alphabet",
      "Reading and writing",
      "Grammar and vocabulary",
      "Conversation",
      "Beginner to advanced levels",
    ],
    slug: "arabic-language",
  },
  {
    title: "Quran Studies",
    description:
      "Improve your Quran recitation and develop a stronger connection with the Book of Allah.",
    icon: BookOpen,
    topics: [
      "Quran reading",
      "Tajweed",
      "Quran memorisation",
      "Recitation improvement",
      "Revision and practice",
    ],
    slug: "quran-studies",
  },
  {
    title: "Islamic Studies",
    description:
      "Explore essential Islamic knowledge and develop a deeper understanding of your faith.",
    icon: GraduationCap,
    topics: [
      "Aqeedah",
      "Fiqh",
      "Seerah",
      "Islamic manners",
      "Daily supplications",
    ],
    slug: "islamic-studies",
  },
];

export default function Courses() {
  return (
    <section className="section">
      <div className="container">
        <div className="text-center">
          <span className="section-label">Our programmes</span>
          <h2 className="section-title">Explore Our Main Courses</h2>
          <p className="section-description mx-auto">
            Discover a learning programme that supports your
            Islamic knowledge and personal development.
          </p>
        </div>

        <div className="cards-grid">
          {courses.map((course) => {
            const Icon = course.icon;

            return (
              <article key={course.slug} className="course-card">
                <div className="card-icon">
                  <Icon size={27} />
                </div>

                <h3>{course.title}</h3>
                <p>{course.description}</p>

                <ul>
                  {course.topics.map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>

                <div className="course-links">
                  <Link href={`/courses/${course.slug}`}>
                    Learn More <ArrowRight size={15} />
                  </Link>

                  <Link href={`/register?course=${course.slug}`}>
                    Register Now
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <Link href="/courses" className="outline-btn">
            View All Courses <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
