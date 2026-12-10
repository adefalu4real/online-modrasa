"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Mail, MessageSquare, Phone, Send, User } from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-[#e4e5dc] bg-[#fafbf9] py-3 pl-11 pr-4 text-sm text-[#173d30] outline-none transition placeholder:text-gray-400 focus:border-[#064E3B] focus:bg-white focus:ring-2 focus:ring-[#064E3B]/10";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to send your message.");
      }

      setSuccess(data.message || "Your message has been sent.");
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to send your message."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#e8e3d7] bg-white p-7 shadow-sm sm:p-9"
    >
      <h2 className="font-serif text-2xl font-bold text-[#064E3B]">
        Send Us a Message
      </h2>
      <p className="mt-2 text-sm text-gray-500">
        Have a question about courses, scheduling, fees, or enrolment? Write to
        our team below.
      </p>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-1.5 block text-sm font-semibold text-[#252A27]">
            Full Name <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <User size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              id="contact-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold text-[#252A27]">
            Email Address <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              id="contact-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="contact-phone" className="mb-1.5 block text-sm font-semibold text-[#252A27]">
            Phone Number <span className="text-xs font-normal text-gray-400">(Optional)</span>
          </label>
          <div className="relative">
            <Phone size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              id="contact-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Your phone or WhatsApp"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-semibold text-[#252A27]">
            Subject <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <MessageSquare size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              id="contact-subject"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Course enquiry, support..."
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="contact-message" className="mb-1.5 block text-sm font-semibold text-[#252A27]">
          Message <span className="text-red-500">*</span>
        </label>
        <textarea
          id="contact-message"
          required
          minLength={10}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us how we can help..."
          className="w-full rounded-xl border border-[#e4e5dc] bg-[#fafbf9] p-4 text-sm text-[#173d30] outline-none transition placeholder:text-gray-400 focus:border-[#064E3B] focus:bg-white focus:ring-2 focus:ring-[#064E3B]/10"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#064E3B] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#0B6B50] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 size={17} className="animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Send size={17} />
            Send Message
          </>
        )}
      </button>
    </form>
  );
}
