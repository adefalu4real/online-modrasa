
const faqs = [
  {
    question: "Who can enrol at Online Madrasah?",
    answer:
      "Our programmes are intended for both children and adults who wish to study Arabic, Quran and Islamic Studies.",
  },
  {
    question: "Are lessons conducted individually?",
    answer:
      "Yes. Our learning model is based on private one-to-one online lessons.",
  },
  {
    question: "What courses are available?",
    answer:
      "We offer Arabic Language, Quran Studies and Islamic Studies.",
  },
  {
    question: "Can I choose a male or female tutor?",
    answer:
      "Yes. Students can indicate their preferred tutor gender, subject to tutor availability.",
  },
  {
    question: "Can I learn from another country?",
    answer:
      "The platform is designed for online learning, allowing students to access lessons remotely, subject to scheduling and service availability.",
  },
  {
    question: "How do I get started?",
    answer:
      "Create an account, select your preferred course, choose an available tutor and arrange your lessons.",
  },
];

export default function FAQ() {
  return (
    <section className="section bg-white">
      <div className="container">
        <div className="text-center">
          <span className="section-label">Need some answers?</span>
          <h2 className="section-title">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="faq-list">
          {faqs.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
