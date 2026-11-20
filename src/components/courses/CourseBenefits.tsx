
import {
  UserRound,
  Clock,
  Laptop,
  HeartHandshake,
} from "lucide-react";

const benefits = [
  {
    icon: UserRound,
    title: "One-to-One Lessons",
    description:
      "Receive individual attention and lessons suited to your learning needs.",
  },
  {
    icon: Clock,
    title: "Flexible Scheduling",
    description:
      "Arrange lesson times that work with your personal schedule.",
  },
  {
    icon: Laptop,
    title: "Learn Online",
    description:
      "Access your lessons from home or anywhere with an internet connection.",
  },
  {
    icon: HeartHandshake,
    title: "Personalised Support",
    description:
      "Get guidance and support as you progress through your learning journey.",
  },
];

export default function CourseBenefits() {
  return (
    <section className="bg-white px-6 py-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <p className="mb-3 font-semibold uppercase tracking-wider text-[#C5A45D]">
            The Online Madrasah Experience
          </p>

          <h2 className="text-3xl font-bold text-[#064E3B]">
            Learning Designed Around You
          </h2>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <div
                key={benefit.title}
                className="rounded-xl bg-[#FAF8F1] p-6"
              >
                <div className="mb-5 inline-flex rounded-xl bg-[#064E3B] p-3 text-white">
                  <Icon size={26} />
                </div>

                <h3 className="mb-3 text-lg font-bold text-[#064E3B]">
                  {benefit.title}
                </h3>

                <p className="leading-7 text-gray-600">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
