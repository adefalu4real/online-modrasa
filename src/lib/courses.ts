import type { CourseCategory } from "@/generated/prisma/enums";

export type CategoryInfo = {
  value: CourseCategory;
  slug: string;
  label: string;
  shortDescription: string;
  description: string;
  level: string;
  number: string;
  topics: string[];
};

export const COURSE_CATEGORIES: CategoryInfo[] = [
  {
    value: "ARABIC_LANGUAGE",
    slug: "arabic-language",
    label: "Arabic Language",
    shortDescription:
      "Develop your Arabic speaking, reading and writing skills.",
    description:
      "Develop your Arabic language skills, from recognising letters to reading, writing and communicating confidently.",
    level: "Beginner to Advanced",
    number: "01",
    topics: [
      "Arabic alphabet and pronunciation",
      "Reading and writing",
      "Arabic grammar",
      "Vocabulary development",
      "Speaking and conversation",
    ],
  },
  {
    value: "QURAN_STUDIES",
    slug: "quran-studies",
    label: "Quran Studies",
    shortDescription: "Learn Quran recitation, Tajweed and memorisation.",
    description:
      "Improve your relationship with the Quran through guided recitation, Tajweed, memorisation and revision.",
    level: "All Learning Levels",
    number: "02",
    topics: [
      "Quran reading",
      "Tajweed rules",
      "Quran memorisation",
      "Recitation improvement",
      "Memorisation revision",
    ],
  },
  {
    value: "ISLAMIC_STUDIES",
    slug: "islamic-studies",
    label: "Islamic Studies",
    shortDescription: "Study Fiqh, Aqeedah, Hadith, Seerah and more.",
    description:
      "Build a sound foundation in Islamic knowledge and learn how to apply Islamic teachings in everyday life.",
    level: "Children and Adults",
    number: "03",
    topics: [
      "Aqeedah (Islamic Creed)",
      "Fiqh (Islamic Jurisprudence)",
      "Seerah (Prophet's Biography)",
      "Islamic manners and character",
      "Daily supplications",
    ],
  },
];

export function getCategoryFromSlug(slug: string): CourseCategory | null {
  const normalized = slug.trim().toLowerCase();
  const match = COURSE_CATEGORIES.find(
    (item) =>
      item.slug === normalized ||
      item.value.toLowerCase() === normalized.replace(/-/g, "_")
  );
  return match?.value ?? null;
}

export function getCategoryInfo(
  categoryOrSlug: CourseCategory | string | null | undefined
): CategoryInfo | null {
  if (!categoryOrSlug) return null;
  const normalized = String(categoryOrSlug).trim().toLowerCase();
  return (
    COURSE_CATEGORIES.find(
      (item) =>
        item.value.toLowerCase() === normalized ||
        item.slug === normalized ||
        item.value.toLowerCase() === normalized.replace(/-/g, "_")
    ) ?? null
  );
}

export function getCategoryLabel(
  category: CourseCategory | string | null | undefined
): string {
  const info = getCategoryInfo(category);
  if (info) return info.label;
  if (!category) return "Category not assigned";
  return String(category).replaceAll("_", " ");
}

export const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const SHORT_DAY_NAMES = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
] as const;
