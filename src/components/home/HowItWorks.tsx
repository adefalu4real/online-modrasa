
import {
  UserPlus,
  BookOpen,
  Users,
  CalendarCheck,
} from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    title: "Create an Account",
    description: "Register and create your student account.",
  },
  {
    icon: BookOpen,
    title: "Select a Course",
    description: "Choose Arabic, Quran or Islamic Studies.",
  },
  {
    icon: Users,
    title: "Choose Your Tutor",
    description: "Select a male or female tutor according to your preference and availability.",
  },
  {
    icon: CalendarCheck,
    title: "Schedule Lessons",
    description: "Arrange your private one-to-one learning sessions.",
  },
];

export default function HowItWorks() {
  return (
    <section className="section process-section">
      <div className="container">
        <div className="text-center">
          <span className="section-label">Simple learning journey</span>
          <h2 className="section-title">How It Works</h2>
          <p className="section-description mx-auto">
            Starting your Islamic learning journey is simple.
          </p>
        </div>

        <div className="steps-grid">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div key={step.title} className="feature-card">
                <div className="step-number">
                  0{index + 1}
                </div>

                <div className="card-icon">
                  <Icon size={25} />
                </div>

                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
