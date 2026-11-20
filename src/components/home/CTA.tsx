
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function CTA() {
  return (
    <section className="section cta-section">
      <div className="container">
        <span className="section-label">
          Begin your learning journey
        </span>

        <h2 className="section-title">
          Take the Next Step in Your Islamic Education
        </h2>

        <p className="section-description">
          Start learning Arabic, Quran and Islamic Studies
          through personalised online lessons.
        </p>

        <Link href="/register" className="primary-btn">
          Register Now
          <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
}
