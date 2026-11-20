
import { MessageSquareQuote } from "lucide-react";

export default function Testimonials() {
  return (
    <section className="section">
      <div className="container text-center">
        <span className="section-label">Student experiences</span>
        <h2 className="section-title">What Our Learners Say</h2>

        <div className="mx-auto mt-9 max-w-2xl rounded-xl border border-[#eae8df] bg-white p-10">
          <MessageSquareQuote
            size={38}
            className="mx-auto text-[#C5A45D]"
          />

          <p className="mt-5 text-lg leading-8 text-[#6B756F]">
            We look forward to sharing genuine experiences
            from our students and families as they become
            available.
          </p>

          <p className="mt-4 text-sm font-semibold text-[#064E3B]">
            Authentic student feedback coming soon
          </p>
        </div>
      </div>
    </section>
  );
}
