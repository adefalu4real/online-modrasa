
import { GraduationCap, ShieldCheck } from "lucide-react";

export default function Tutors() {
  return (
    <section className="section dark-section">
      <div className="container">
        <div className="text-center">
          <span className="section-label !text-[#C5A45D]">
            Learn with guidance
          </span>

          <h2 className="section-title">
            Meet Our Teaching Team
          </h2>

          <p className="section-description mx-auto">
            We aim to connect students with suitable tutors
            for personalised Islamic learning.
          </p>
        </div>

        <div className="notice-card mt-10 grid gap-6 md:grid-cols-2">
          <div className="flex gap-4">
            <GraduationCap
              className="shrink-0 text-[#C5A45D]"
              size={35}
            />
            <div>
              <h3 className="mb-2 text-xl font-semibold">
                Suitable Learning Guidance
              </h3>
              <p className="text-sm text-[#D6E5DD]">
                Students can express their preferred tutor
                gender and choose according to availability.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <ShieldCheck
              className="shrink-0 text-[#C5A45D]"
              size={35}
            />
            <div>
              <h3 className="mb-2 text-xl font-semibold">
                Responsible Tutor Selection
              </h3>
              <p className="text-sm text-[#D6E5DD]">
                Tutor profiles and relevant qualifications
                will be presented accurately once verified.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
