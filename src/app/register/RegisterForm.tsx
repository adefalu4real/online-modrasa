
"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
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
  BookMarked,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

type GenderPreference = "male" | "female" | "no-preference";

type CourseCategory =
  | "ARABIC_LANGUAGE"
  | "QURAN_STUDIES"
  | "ISLAMIC_STUDIES";

type CourseOption = {
  id: string;
  name: string;
  slug: string;
  category: CourseCategory | null;
  description: string | null;
  level: string;
  tutor: string | null;
  fee: number | string;
  duration: string | null;
};

type FormData = {
  fullName: string;
  email: string;
  phone: string;
  guardianName: string;
  guardianPhone: string;
  lecturerGender: GenderPreference;
  notes: string;
  password: string;
};

const categoryOptions: {
  value: CourseCategory;
  label: string;
  description: string;
}[] = [
  {
    value: "ARABIC_LANGUAGE",
    label: "Arabic Language",
    description: "Develop your Arabic speaking, reading and writing skills.",
  },
  {
    value: "QURAN_STUDIES",
    label: "Quran Studies",
    description: "Learn Quran recitation, Tajweed and memorisation.",
  },
  {
    value: "ISLAMIC_STUDIES",
    label: "Islamic Studies",
    description: "Study Fiqh, Aqeedah, Hadith, Seerah and more.",
  },
];

const initialFormData: FormData = {
  fullName: "",
  email: "",
  phone: "",
  guardianName: "",
  guardianPhone: "",
  lecturerGender: "no-preference",
  notes: "",
  password: "",
};

const inputClass =
  "w-full rounded-xl border border-[#e6e9e4] bg-[#fafbf9] py-3.5 pl-11 pr-4 text-sm text-[#173d30] outline-none transition-all placeholder:text-gray-400 hover:border-[#b9cbbd] focus:border-[#176344] focus:bg-white focus:ring-4 focus:ring-[#176344]/10";

function getCategoryFromParam(
  value: string | null
): CourseCategory | null {
  if (!value) return null;

  const normalized = value.toUpperCase().replace(/-/g, "_");

  if (
    normalized === "ARABIC_LANGUAGE" ||
    normalized === "QURAN_STUDIES" ||
    normalized === "ISLAMIC_STUDIES"
  ) {
    return normalized;
  }

  return null;
}

type FieldProps = {
  label: string;
  name: keyof FormData;
  placeholder: string;
  icon: React.ElementType;
  type?: string;
  required?: boolean;
  value: string;
  error?: string;
  onChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => void;
};

function Field({
  label,
  name,
  placeholder,
  icon: Icon,
  type = "text",
  required = true,
  value,
  error,
  onChange,
}: FieldProps) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-[#344b40]"
      >
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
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
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          aria-invalid={!!error}
          autoComplete={
            name === "password"
              ? "new-password"
              : name === "email"
                ? "email"
                : name === "fullName"
                  ? "name"
                  : "off"
          }
          className={`${inputClass} ${
            error ? "border-red-400 focus:border-red-400" : ""
          }`}
        />
      </div>

      {error && (
        <p className="mt-1.5 text-xs text-red-500">{error}</p>
      )}
    </div>
  );
}

export default function RegisterForm() {
  const searchParams = useSearchParams();

  const preSelectedCourse = searchParams.get("course");
  const preSelectedCategory = searchParams.get("category");

  const [formData, setFormData] =
    useState<FormData>(initialFormData);

  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState("");

  const [selectedCategory, setSelectedCategory] =
    useState<CourseCategory | "">("");

  const [selectedSubjectIds, setSelectedSubjectIds] =
    useState<string[]>([]);

  const [errors, setErrors] =
    useState<Record<string, string>>({});

  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadCourses() {
      try {
        setCoursesLoading(true);
        setCoursesError("");

        const response = await fetch("/api/courses", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load available subjects.");
        }

        const data: CourseOption[] = await response.json();

        if (!cancelled) {
          setCourses(data);

          const categoryFromUrl =
            getCategoryFromParam(preSelectedCategory);

          if (categoryFromUrl) {
            setSelectedCategory(categoryFromUrl);
          }

          if (preSelectedCourse) {
            const matchedCourse = data.find(
              (course) =>
                course.id === preSelectedCourse ||
                course.slug === preSelectedCourse
            );

            if (matchedCourse?.category) {
              setSelectedCategory(matchedCourse.category);
              setSelectedSubjectIds([matchedCourse.id]);
            }
          }
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Subject loading failed:", error);
          setCoursesError(
            "We couldn't load subjects. Please refresh the page."
          );
        }
      } finally {
        if (!cancelled) {
          setCoursesLoading(false);
        }
      }
    }

    loadCourses();

    return () => {
      cancelled = true;
    };
  }, [preSelectedCategory, preSelectedCourse]);

  const availableSubjects = courses.filter(
    (course) => course.category === selectedCategory
  );

  const selectedSubjects = availableSubjects.filter((course) =>
    selectedSubjectIds.includes(course.id)
  );

  const selectedFirstSubject = selectedSubjects[0];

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

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value as CourseCategory);
    setSelectedSubjectIds([]);

    setErrors((prev) => ({
      ...prev,
      category: "",
      subjects: "",
    }));
  };

  const handleSubjectToggle = (subjectId: string) => {
    setSelectedSubjectIds((prev) =>
      prev.includes(subjectId)
        ? prev.filter((id) => id !== subjectId)
        : [...prev, subjectId]
    );

    setErrors((prev) => ({
      ...prev,
      subjects: "",
    }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!selectedCategory) {
      newErrors.category = "Please select a category.";
    }

    if (selectedSubjectIds.length === 0) {
      newErrors.subjects = "Please select at least one subject.";
    } else {
      const validSelectedSubjects = courses.filter(
        (course) =>
          course.category === selectedCategory &&
          selectedSubjectIds.includes(course.id)
      );

      if (validSelectedSubjects.length !== selectedSubjectIds.length) {
        newErrors.subjects =
          "One or more selected subjects are no longer available. Please review your selection.";
      }
    }

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Please enter your full name.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required.";
    }

    if (!formData.guardianName.trim()) {
      newErrors.guardianName = "Guardian name is required.";
    }

    if (!formData.guardianPhone.trim()) {
      newErrors.guardianPhone = "Guardian phone is required.";
    }

    if (!formData.password.trim()) {
      newErrors.password = "Password is required.";
    } else if (formData.password.length < 8) {
      newErrors.password =
        "Password must be at least 8 characters.";
    }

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
      const supabase = createClient();

      const firstSubject = selectedSubjects[0];

      const { error } = await supabase.auth.signUp({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,

        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
            "/signin?registered=1"
          )}`,

          data: {
            fullName: formData.fullName.trim(),
            phone: formData.phone.trim(),
            guardianName: formData.guardianName.trim(),
            guardianPhone: formData.guardianPhone.trim(),

            // New category-based registration details
            category: selectedCategory,
            subjectIds: selectedSubjectIds,

            // Retained for compatibility with the existing dashboard
            course: firstSubject?.name ?? "",
            courseId: firstSubject?.id ?? "",

            lecturerGender: formData.lecturerGender,
            notes: formData.notes.trim(),
          },
        },
      });

      if (error) {
        throw error;
      }

      setSubmitted(true);
    } catch (error) {
      console.error("Registration failed:", error);

      setErrors((prev) => ({
        ...prev,
        form:
          error instanceof Error
            ? error.message
            : "Unable to complete registration. Please try again.",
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

  const selectedCategoryLabel =
    categoryOptions.find(
      (category) => category.value === selectedCategory
    )?.label ?? "Not selected";

  if (submitted) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f8f4] px-5 py-16">
        <div className="w-full max-w-lg rounded-3xl border border-[#e8eee8] bg-white p-8 text-center shadow-xl shadow-[#173d30]/5 sm:p-12">
          <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-full bg-[#e7f5ec] text-[#176344]">
            <CheckCircle2 size={45} />
          </div>

          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#b18b45]">
            Registration Received
          </span>

          <h1 className="mt-4 text-3xl font-bold text-[#173d30]">
            Verify your email address
          </h1>

          <p className="mt-4 text-sm leading-7 text-gray-500">
            Thank you, {formData.fullName}. We have received your
            registration for{" "}
            <strong className="text-[#176344]">
              {selectedCategoryLabel}
            </strong>
            {" "}with the following subjects:
          </p>

          <div className="mt-5 rounded-2xl bg-[#f6f8f4] p-5 text-left">
            <ul className="space-y-2">
              {selectedSubjects.map((subject) => (
                <li
                  key={subject.id}
                  className="flex items-center gap-2 text-sm font-semibold text-[#173d30]"
                >
                  <CheckCircle2
                    size={16}
                    className="shrink-0 text-[#176344]"
                  />
                  {subject.name}
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-5 text-sm leading-7 text-gray-500">
            Please check your email and click the verification
            link to complete your registration.
          </p>

          <div className="mt-7 rounded-2xl bg-[#f6f8f4] p-5 text-left">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Verification email sent to
            </p>

            <p className="mt-2 break-all font-semibold text-[#173d30]">
              {formData.email}
            </p>
          </div>

          <div className="mt-7 rounded-2xl border border-[#e8ece6] p-5 text-left">
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-[#176344]" size={22} />
              <p className="text-sm font-semibold text-[#173d30]">
                Your information is protected
              </p>
            </div>

            <p className="mt-2 text-xs leading-6 text-gray-500">
              Your registration will be completed after you verify
              your email address.
            </p>
          </div>

          <p className="mt-8 text-sm text-[#176344]">
            Waiting for you to verify your email.
          </p>

          <Link
            href="/signin"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#176344] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#104c33]"
          >
            Go to Sign In
            <ArrowRight size={17} />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f7f3]">
      <nav className="border-b border-[#e8ece6] bg-white px-5 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#176344] text-white">
              <BookOpen size={22} />
            </div>

            <span className="text-xl font-extrabold tracking-tight text-[#173d30]">
              Noorul Ilm{" "}
              <span className="text-[#b18b45]">
                Online Madrasah.
              </span>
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

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[0.8fr_1.5fr] lg:gap-12 lg:px-8 lg:py-14">
        <aside className="relative h-fit overflow-hidden rounded-[2rem] bg-[#123e2e] p-8 text-white shadow-2xl shadow-[#123e2e]/10 lg:sticky lg:top-8 lg:min-h-[690px] lg:p-10">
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
                <span className="text-[#d7bd83]">lifelong</span>{" "}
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
                <div key={item.title} className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#d7bd83]">
                    <item.icon size={21} />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold">{item.title}</h3>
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
              Choose one learning category and select the subjects
              you wish to study. You can select more than one subject
              within your chosen category.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="overflow-hidden rounded-[1.75rem] border border-[#e8ece6] bg-white shadow-xl shadow-[#173d30]/5"
          >
            <div className="space-y-10 p-6 sm:p-9">
              <section>
                <SectionHeading
                  number="01"
                  title="Choose Your Category"
                  description="Select the main programme you want to enrol in."
                />

                <div>
                  <label
                    htmlFor="category"
                    className="mb-2 block text-sm font-semibold text-[#344b40]"
                  >
                    Learning Category
                    <span className="ml-1 text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <BookOpen
                      size={19}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#176344]"
                    />

                    <select
                      id="category"
                      value={selectedCategory}
                      onChange={(e) =>
                        handleCategoryChange(e.target.value)
                      }
                      required
                      disabled={coursesLoading || !!coursesError}
                      className={`${inputClass} appearance-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-60`}
                    >
                      <option value="">
                        {coursesLoading
                          ? "Loading categories..."
                          : "Select a learning category"}
                      </option>

                      {categoryOptions.map((category) => (
                        <option
                          key={category.value}
                          value={category.value}
                        >
                          {category.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {errors.category && (
                    <p className="mt-2 text-xs text-red-500">
                      {errors.category}
                    </p>
                  )}
                </div>

                {selectedCategory && (
                  <div className="mt-5 rounded-2xl border border-[#e5ece5] bg-[#f8faf7] p-4">
                    <p className="text-sm font-bold text-[#173d30]">
                      {
                        categoryOptions.find(
                          (item) => item.value === selectedCategory
                        )?.label
                      }
                    </p>

                    <p className="mt-1 text-xs leading-6 text-gray-500">
                      {
                        categoryOptions.find(
                          (item) => item.value === selectedCategory
                        )?.description
                      }
                    </p>
                  </div>
                )}
              </section>

              <div className="border-t border-[#edf0eb]" />

              <section>
                <SectionHeading
                  number="02"
                  title="Select Your Subjects"
                  description="Choose one or more active subjects in your selected category."
                />

                {!selectedCategory ? (
                  <div className="rounded-2xl border border-dashed border-[#dce5dc] bg-[#fafbf9] p-6 text-center">
                    <BookMarked
                      size={28}
                      className="mx-auto text-[#9aab9e]"
                    />
                    <p className="mt-3 text-sm font-semibold text-[#52675b]">
                      Select a category first
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Available subjects will appear here.
                    </p>
                  </div>
                ) : coursesLoading ? (
                  <div className="rounded-2xl bg-[#f8faf7] p-6 text-center text-sm text-gray-500">
                    Loading available subjects...
                  </div>
                ) : availableSubjects.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#dce5dc] bg-[#fafbf9] p-6 text-center">
                    <BookMarked
                      size={28}
                      className="mx-auto text-[#9aab9e]"
                    />
                    <p className="mt-3 text-sm font-semibold text-[#52675b]">
                      No active subjects in this category yet
                    </p>
                    <p className="mt-1 text-xs leading-6 text-gray-400">
                      Please choose another category or contact the
                      Madrasah for assistance.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {availableSubjects.map((subject) => {
                      const checked = selectedSubjectIds.includes(
                        subject.id
                      );

                      return (
                        <label
                          key={subject.id}
                          className={`flex cursor-pointer items-start gap-4 rounded-2xl border-2 p-4 transition-all ${
                            checked
                              ? "border-[#176344] bg-[#edf5ef]"
                              : "border-[#e8ece6] bg-white hover:border-[#b8cbbd] hover:bg-[#fafcf9]"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              handleSubjectToggle(subject.id)
                            }
                            className="mt-1 h-4 w-4 shrink-0 accent-[#176344]"
                          />

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-sm font-bold text-[#173d30]">
                                {subject.name}
                              </span>

                              {checked && (
                                <span className="rounded-full bg-[#176344]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#176344]">
                                  Selected
                                </span>
                              )}
                            </div>

                            {subject.description && (
                              <p className="mt-1 text-xs leading-6 text-gray-500">
                                {subject.description}
                              </p>
                            )}

                            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400">
                              {subject.level && (
                                <span>{subject.level}</span>
                              )}

                              {subject.duration && (
                                <span>{subject.duration}</span>
                              )}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}

                {selectedSubjectIds.length > 0 && (
                  <p className="mt-3 text-xs font-semibold text-[#176344]">
                    {selectedSubjectIds.length} subject
                    {selectedSubjectIds.length === 1 ? "" : "s"} selected
                  </p>
                )}

                {errors.subjects && (
                  <p className="mt-2 text-xs text-red-500">
                    {errors.subjects}
                  </p>
                )}
              </section>

              <div className="border-t border-[#edf0eb]" />

              <section>
                <SectionHeading
                  number="03"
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

              <section>
                <SectionHeading
                  number="04"
                  title="Student Information"
                  description="Tell us about the student."
                />

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Full Name"
                    name="fullName"
                    placeholder="Enter your full name"
                    icon={User}
                    value={formData.fullName}
                    error={errors.fullName}
                    onChange={handleChange}
                  />

                  <Field
                    label="Email Address"
                    name="email"
                    placeholder="example@email.com"
                    icon={Mail}
                    type="email"
                    value={formData.email}
                    error={errors.email}
                    onChange={handleChange}
                  />

                  <Field
                    label="Phone Number"
                    name="phone"
                    placeholder="Enter phone number"
                    icon={Phone}
                    type="tel"
                    value={formData.phone}
                    error={errors.phone}
                    onChange={handleChange}
                  />

                  <Field
                    label="Password"
                    name="password"
                    placeholder="Create a password (minimum 8 characters)"
                    icon={ShieldCheck}
                    type="password"
                    value={formData.password}
                    error={errors.password}
                    onChange={handleChange}
                  />
                </div>
              </section>

              <div className="border-t border-[#edf0eb]" />

              <section>
                <SectionHeading
                  number="05"
                  title="Guardian Information"
                  description="Provide a parent or guardian's contact details."
                />

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Guardian Full Name"
                    name="guardianName"
                    placeholder="Enter guardian's name"
                    icon={User}
                    value={formData.guardianName}
                    error={errors.guardianName}
                    onChange={handleChange}
                  />

                  <Field
                    label="Guardian Phone Number"
                    name="guardianPhone"
                    placeholder="Enter guardian's phone"
                    icon={Phone}
                    type="tel"
                    value={formData.guardianPhone}
                    error={errors.guardianPhone}
                    onChange={handleChange}
                  />
                </div>
              </section>

              <div className="border-t border-[#edf0eb]" />

              <section>
                <SectionHeading
                  number="06"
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

              {errors.form && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 p-4 text-sm text-red-600"
                >
                  {errors.form}
                </div>
              )}
            </div>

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
                    Selected Category
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#173d30]">
                    {selectedCategoryLabel}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">
                    Selected Subjects
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#173d30]">
                    {selectedSubjects.length > 0
                      ? selectedSubjects.map((subject) => subject.name).join(", ")
                      : "None selected"}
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
                  <p className="text-xs text-gray-400">Student Name</p>
                  <p className="mt-1 text-sm font-semibold text-[#173d30]">
                    {formData.fullName || "Not provided"}
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <p className="text-xs text-gray-400">Email Address</p>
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
                  disabled={
                    isSubmitting ||
                    coursesLoading ||
                    !!coursesError ||
                    courses.length === 0
                  }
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
            © {new Date().getFullYear()} Noorul Ilm Online Madrasah.
            All rights reserved.
          </p>
        </section>
      </div>
    </main>
  );
}
