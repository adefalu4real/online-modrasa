
"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

import {
  BookOpen,
  User,
  Mail,
  Phone,
  Mars,
  Venus,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Users,
  MessageSquare,
  Clock3,
} from "lucide-react";

import { courses, courseName } from "@/components/dashboard/data";

type GenderPreference = "male" | "female" | "no-preference";

type FormData = {
  fullName: string;
  email: string;
  phone: string;
  guardianName: string;
  guardianPhone: string;
  course: string;
  lecturerGender: GenderPreference;
  notes: string;
};

const initialFormData: FormData = {
  fullName: "",
  email: "",
  phone: "",
  guardianName: "",
  guardianPhone: "",
  course: "",
  lecturerGender: "no-preference",
  notes: "",
};

const inputClass =
  "w-full rounded-xl border border-[#e6e9e4] bg-[#fafbf9] py-3.5 pl-11 pr-4 text-sm text-[#173d30] outline-none transition-all placeholder:text-gray-400 hover:border-[#b9cbbd] focus:border-[#176344] focus:bg-white focus:ring-4 focus:ring-[#176344]/10";

export default function RegisterForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const preSelectedCourse = searchParams.get("course");

  const [formData, setFormData] =
    useState<FormData>(initialFormData);

  const [errors, setErrors] = useState<
    Record<string, string>
  >({});

  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (preSelectedCourse) {
      setFormData((prev) => ({
        ...prev,
        course: preSelectedCourse,
      }));
    }
  }, [preSelectedCourse]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim())
      newErrors.fullName = "Please enter your full name";

    if (!formData.email.trim()) {
      newErrors.email = "Email address is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      newErrors.email = "Enter a valid email address";
    }

    if (!formData.phone.trim())
      newErrors.phone = "Phone number is required";

    if (!formData.course)
      newErrors.course = "Please select a course";

    if (!formData.guardianName.trim())
      newErrors.guardianName = "Guardian name is required";

    if (!formData.guardianPhone.trim())
      newErrors.guardianPhone = "Guardian phone is required";

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const registration = {
        id: Date.now().toString(),
        ...formData,
        courseName: courseName(formData.course),
        status: "trial",
        fee: "due",
        attendance: "—",
        registeredAt: new Date().toISOString(),
      };

      const existingRegistrations = JSON.parse(
        localStorage.getItem("studentRegistrations") || "[]"
      );

      existingRegistrations.unshift(registration);

      localStorage.setItem(
        "studentRegistrations",
        JSON.stringify(existingRegistrations)
      );

      setSubmitted(true);

      setTimeout(() => {
        router.push("/dashboard");
      }, 2500);
    } catch (error) {
      console.error("Registration failed:", error);
      setErrors((prev) => ({
        ...prev,
        form: "Unable to complete registration. Please try again.",
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const genderOptions = [
    {
      value: "no-preference",
      label: "No Preference",
      description: "Either male or female",
      icon: Users,
    },
    {
      value: "male",
      label: "Male Lecturer",
      description: "I prefer a male teacher",
      icon: Mars,
    },
    {
      value: "female",
      label: "Female Lecturer",
      description: "I prefer a female teacher",
      icon: Venus,
    },
  ];

  const SectionHeading = ({
    number,
    title,
    description,
  }: {
    number: string;
    title: string;
    description: string;
  }) => (
    <div className="mb-6 flex items-start gap-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf3ed] text-sm font-bold text-[#176344]">
        {number}
      </div>

      <div>
        <h2 className="text-lg font-bold text-[#173d30]">
          {title}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          {description}
        </p>
      </div>
    </div>
  );

  const Field = ({
    label,
    name,
    placeholder,
    icon: Icon,
    type = "text",
    required = true,
  }: {
    label: string;
    name: keyof FormData;
    placeholder: string;
    icon: React.ElementType;
    type?: string;
    required?: boolean;
  }) => (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-[#344b40]"
      >
        {label}
        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </label>

      <div className="relative">
        <Icon
          size={18}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          id={name}
          name={name}
          type={type}
          value={formData[name]}
          onChange={handleChange}
          placeholder={placeholder}
          required={required}
          aria-invalid={!!errors[name]}
          className={`${inputClass} ${
            errors[name]
              ? "border-red-400 focus:border-red-400"
              : ""
          }`}
        />
      </div>

      {errors[name] && (
        <p className="mt-1.5 text-xs text-red-500">
          {errors[name]}
        </p>
      )}
    </div>
  );

  if (submitted) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f8f4] px-5 py-16">
        <div className="w-full max-w-lg rounded-3xl border border-[#e8eee8] bg-white p-8 text-center shadow-xl shadow-[#173d30]/5 sm:p-12">
          <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-full bg-[#e7f5ec] text-[#176344]">
            <CheckCircle2 size={45} />
          </div>

          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#b18b45]">
            Registration Complete
          </span>

          <h1 className="mt-4 text-3xl font-bold text-[#173d30]">
            Welcome aboard!
          </h1>

          <p className="mt-4 text-sm leading-7 text-gray-500">
            Thank you, {formData.fullName}. Your registration
            for{" "}
            <strong className="text-[#176344]">
              {courseName(formData.course)}
            </strong>{" "}
            has been received successfully.
          </p>

          <div className="mt-7 rounded-2xl bg-[#f6f8f4] p-5 text-left">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Lecturer Preference
            </p>

            <p className="mt-2 font-semibold text-[#173d30]">
              {formData.lecturerGender === "no-preference"
                ? "No Preference"
                : formData.lecturerGender === "male"
                ? "Male Lecturer"
                : "Female Lecturer"}
            </p>
          </div>

          <div className="mt-8 flex items-center justify-center gap-2 text-sm text-[#176344]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#176344]" />
            Redirecting to your dashboard...
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f7f3]">

      {/* Top Navigation */}
      <nav className="border-b border-[#e8ece6] bg-white px-5 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <Link
            href="/"
            className="flex items-center gap-2.5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#176344] text-white">
              <BookOpen size={22} />
            </div>

            <span className="text-xl font-extrabold tracking-tight text-[#173d30]">
              Online <span className="text-[#b18b45]">Madrasah.</span>
            </span>
          </Link>

          <Link
            href="/courses"
            className="flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-[#176344]"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">Back to courses</span>
            <span className="sm:hidden">Back</span>
          </Link>

        </div>
      </nav>

      {/* Main Content */}
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[0.8fr_1.5fr] lg:gap-12 lg:px-8 lg:py-14">

        {/* Left Branding Panel */}
        <aside className="relative h-fit overflow-hidden rounded-[2rem] bg-[#123e2e] p-8 text-white shadow-2xl shadow-[#123e2e]/10 lg:sticky lg:top-8 lg:min-h-[690px] lg:p-10">

          {/* Decorative elements */}
          <div className="pointer-events-none absolute -right-24 -top-20 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-12 -top-8 h-48 w-48 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full border border-[#c9a35d]/20" />

          <div className="relative z-10 flex h-full flex-col">

            <div className="flex items-center gap-2 text-[#d7bd83]">
              <Sparkles size={18} />
              <span className="text-xs font-bold uppercase tracking-[0.2em]">
                Begin Your Journey
              </span>
            </div>

            <div className="my-10">
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-[#d7bd83]/30 bg-white/10 text-[#e4ca91]">
                <GraduationCap size={42} />
              </div>

              <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                Knowledge is a{" "}
                <span className="text-[#d7bd83]">
                  lifelong
                </span>{" "}
                journey.
              </h1>

              <p className="mt-6 max-w-sm text-sm leading-8 text-white/65">
                Take the first step towards meaningful Islamic
                learning. Register today and begin learning
                with dedicated teachers.
              </p>
            </div>

            <div className="space-y-5">

              {[
                {
                  icon: BookOpen,
                  title: "Quality Islamic Education",
                  text: "Structured learning for every student.",
                },
                {
                  icon: Users,
                  title: "Dedicated Lecturers",
                  text: "Learn with experienced instructors.",
                },
                {
                  icon: ShieldCheck,
                  title: "Student Focused",
                  text: "A learning experience built around you.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-4"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#d7bd83]">
                    <item.icon size={21} />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-6 text-white/55">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}

            </div>

            <div className="mt-auto hidden border-t border-white/10 pt-8 lg:block">
              <p className="text-xs italic leading-7 text-white/50">
                "My Lord, increase me in knowledge."
              </p>
              <p className="mt-1 text-xs font-semibold text-[#d7bd83]">
                Qur'an 20:114
              </p>
            </div>

          </div>
        </aside>

        {/* Registration Form */}
        <section>

          <div className="mb-8">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#e7f1e9] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#176344]">
              <Sparkles size={14} />
              Student Enrolment
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-[#173d30] sm:text-4xl">
              Create your registration
            </h2>

            <p className="mt-3 text-sm leading-7 text-gray-500">
              Complete the information below to get started.
              Fields marked with an asterisk are required.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="overflow-hidden rounded-[1.75rem] border border-[#e8ece6] bg-white shadow-xl shadow-[#173d30]/5"
          >

            <div className="space-y-10 p-6 sm:p-9">

              {/* Course Selection */}
              <section>
                <SectionHeading
                  number="01"
                  title="Choose Your Course"
                  description="Select the programme you want to enrol in."
                />

                <div>
                  <label
                    htmlFor="course"
                    className="mb-2 block text-sm font-semibold text-[#344b40]"
                  >
                    Available Courses
                    <span className="ml-1 text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <BookOpen
                      size={19}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#176344]"
                    />

                    <select
                      id="course"
                      name="course"
                      value={formData.course}
                      onChange={handleChange}
                      required
                      className={`${inputClass} appearance-none cursor-pointer`}
                    >
                      <option value="">Select a course</option>

                      {courses.map((course) => (
                        <option
                          key={course.id}
                          value={course.id}
                        >
                          {course.name} ({course.level})
                        </option>
                      ))}
                    </select>
                  </div>

                  {errors.course && (
                    <p className="mt-2 text-xs text-red-500">
                      {errors.course}
                    </p>
                  )}
                </div>
              </section>

              <div className="border-t border-[#edf0eb]" />

              {/* Lecturer Preference */}
              <section>
                <SectionHeading
                  number="02"
                  title="Lecturer Preference"
                  description="Choose your preferred lecturer."
                />

                <div className="grid gap-3 sm:grid-cols-3">
                  {genderOptions.map((option) => {
                    const Icon = option.icon;

                    const selected =
                      formData.lecturerGender === option.value;

                    return (
                      <label
                        key={option.value}
                        className={`relative cursor-pointer rounded-2xl border-2 p-4 transition-all duration-200 ${
                          selected
                            ? "border-[#176344] bg-[#edf5ef] shadow-sm"
                            : "border-[#e8ece6] bg-white hover:border-[#b8cbbd] hover:bg-[#fafcf9]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="lecturerGender"
                          value={option.value}
                          checked={selected}
                          onChange={handleChange}
                          className="sr-only"
                        />

                        {selected && (
                          <CheckCircle2
                            size={18}
                            className="absolute right-3 top-3 text-[#176344]"
                          />
                        )}

                        <div className="flex flex-col items-center text-center">
                          <div
                            className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl ${
                              selected
                                ? "bg-[#176344] text-white"
                                : "bg-[#f0f3ef] text-[#176344]"
                            }`}
                          >
                            <Icon size={23} />
                          </div>

                          <span className="text-sm font-bold text-[#173d30]">
                            {option.label}
                          </span>

                          <span className="mt-1 text-xs leading-5 text-gray-500">
                            {option.description}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </section>

              <div className="border-t border-[#edf0eb]" />

              {/* Student Details */}
              <section>
                <SectionHeading
                  number="03"
                  title="Student Information"
                  description="Tell us about the student."
                />

                <div className="grid gap-5 sm:grid-cols-2">

                  <Field
                    label="Full Name"
                    name="fullName"
                    placeholder="Enter your full name"
                    icon={User}
                  />

                  <Field
                    label="Email Address"
                    name="email"
                    placeholder="example@email.com"
                    icon={Mail}
                    type="email"
                  />

                  <Field
                    label="Phone Number"
                    name="phone"
                    placeholder="Enter phone number"
                    icon={Phone}
                    type="tel"
                  />

                </div>
              </section>

              <div className="border-t border-[#edf0eb]" />

              {/* Guardian Details */}
              <section>
                <SectionHeading
                  number="04"
                  title="Guardian Information"
                  description="Provide a parent or guardian's contact details."
                />

                <div className="grid gap-5 sm:grid-cols-2">

                  <Field
                    label="Guardian Full Name"
                    name="guardianName"
                    placeholder="Enter guardian's name"
                    icon={User}
                  />

                  <Field
                    label="Guardian Phone Number"
                    name="guardianPhone"
                    placeholder="Enter guardian's phone"
                    icon={Phone}
                    type="tel"
                  />

                </div>
              </section>

              <div className="border-t border-[#edf0eb]" />

              {/* Additional Notes */}
              <section>
                <SectionHeading
                  number="05"
                  title="Additional Information"
                  description="Anything else we should know?"
                />

                <div>
                  <label
                    htmlFor="notes"
                    className="mb-2 block text-sm font-semibold text-[#344b40]"
                  >
                    Additional Notes
                    <span className="ml-2 text-xs font-normal text-gray-400">
                      (Optional)
                    </span>
                  </label>

                  <div className="relative">
                    <MessageSquare
                      size={18}
                      className="absolute left-3.5 top-4 text-gray-400"
                    />

                    <textarea
                      id="notes"
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      rows={4}
                      placeholder="Preferred schedule, special requirements, or other information..."
                      className={`${inputClass} resize-none pl-11`}
                    />
                  </div>
                </div>
              </section>

              {/* Error Message */}
              {errors.form && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 p-4 text-sm text-red-600"
                >
                  {errors.form}
                </div>
              )}

            </div>

            {/* Live Summary */}
            <div className="border-t border-[#e8ece6] bg-[#f8faf7] p-6 sm:p-9">

              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7f1e9] text-[#176344]">
                  <Clock3 size={20} />
                </div>

                <div>
                  <h3 className="font-bold text-[#173d30]">
                    Registration Overview
                  </h3>
                  <p className="text-xs text-gray-500">
                    Your information at a glance
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">

                <div>
                  <p className="text-xs text-gray-400">
                    Selected Course
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#173d30]">
                    {formData.course
                      ? courseName(formData.course)
                      : "Not selected"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">
                    Lecturer Preference
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#173d30]">
                    {formData.lecturerGender === "no-preference"
                      ? "No Preference"
                      : formData.lecturerGender === "male"
                      ? "Male Lecturer"
                      : "Female Lecturer"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">
                    Student Name
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#173d30]">
                    {formData.fullName || "Not provided"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">
                    Email Address
                  </p>
                  <p className="mt-1 break-all text-sm font-semibold text-[#173d30]">
                    {formData.email || "Not provided"}
                  </p>
                </div>

              </div>

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">

                <Link
                  href="/courses"
                  className="rounded-xl border border-[#dfe7df] bg-white px-6 py-3.5 text-center text-sm font-semibold text-[#52675b] transition hover:border-[#176344] hover:text-[#176344]"
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group flex items-center justify-center gap-3 rounded-xl bg-[#176344] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-[#176344]/20 transition-all hover:-translate-y-0.5 hover:bg-[#104c33] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting
                    ? "Processing Registration..."
                    : "Complete Registration"}

                  {!isSubmitting && (
                    <ArrowRight
                      size={18}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  )}
                </button>

              </div>

              <div className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-gray-400">
                <ShieldCheck size={15} className="text-[#176344]" />
                Your registration details are handled with care.
              </div>

            </div>
          </form>

          <p className="mt-7 text-center text-xs text-gray-400">
            © {new Date().getFullYear()} Online Madrasah. All rights reserved.
          </p>

        </section>
      </div>
    </main>
  );
}
