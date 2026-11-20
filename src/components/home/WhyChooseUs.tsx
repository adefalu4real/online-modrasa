
import {
  UserRound,
  Globe,
  CalendarDays,
  HeartHandshake,
} from "lucide-react";

const benefits = [
  {
    icon: UserRound,
    title: "Personalised Learning",
    description:
      "Lessons are delivered individually, allowing students to learn at a pace suited to their needs.",
  },
  {
    icon: Globe,
    title: "Learn From Anywhere",
    description:
      "Access Islamic education online from the comfort of your home, wherever you are.",
  },
  {
    icon: CalendarDays,
    title: "Flexible Scheduling",
    description:
      "Choose lesson times based on tutor availability and your preferred schedule.",
  },
  {
    icon: HeartHandshake,
    title: "Supportive Learning",
    description:
      "Enjoy a welcoming learning environment focused on patience, guidance and progress.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="section bg-white">
      <div className="container">
        <div className="text-center">
          <span className="section-label">The Online Madrasah difference</span>
          <h2 className="section-title">Why Choose Online Madrasah?</h2>
          <p className="section-description mx-auto">
            We aim to make learning Islamic knowledge accessible,
            engaging and convenient for every student.
          </p>
        </div>

        <div className="cards-grid">
          {benefits.map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.title} className="feature-card">
                <div className="card-icon">
                  <Icon size={26} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
