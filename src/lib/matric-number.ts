
import { prisma } from "@/lib/prisma";
import { CourseCategory } from "@/generated/prisma/client";

// New category-based matric number prefixes
const categoryPrefixes: Record<CourseCategory, string> = {
  ARABIC_LANGUAGE: "ARB",
  QURAN_STUDIES: "QUR",
  ISLAMIC_STUDIES: "ISL",
};

// Old course-based prefixes retained for compatibility
const coursePrefixes: Record<string, string> = {
  qaida: "QAI",
  tajweed: "TAJ",
  hifz: "HIF",
  arabic: "ARB",
  fiqh: "FIQ",
};

function getCoursePrefix(course: string) {
  return (
    coursePrefixes[course.toLowerCase()] ??
    course.replace(/[^a-zA-Z0-9]/g, "").slice(0, 3).toUpperCase()
  );
}

/**
 * Legacy matric number generator.
 * Kept for existing authentication callback and dashboard code.
 */
export async function assignMatricNumber(
  studentId: string,
  course: string
) {
  return prisma.$transaction(async (tx) => {
    const student = await tx.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      throw new Error("Student record not found.");
    }

    if (student.matricNumber) {
      return student.matricNumber;
    }

    const year = new Date().getFullYear();
    const prefix = getCoursePrefix(course);
    const lockKey = `${prefix}/${year}`;

    await tx.$queryRaw`
      SELECT pg_advisory_xact_lock(hashtext(${lockKey}))::text
    `;

    const beginning = `${prefix}/${year}/`;

    const existingStudents = await tx.student.findMany({
      where: {
        matricNumber: {
          startsWith: beginning,
        },
      },
      select: {
        matricNumber: true,
      },
    });

    const highestNumber = existingStudents.reduce((highest, item) => {
      const serial = Number(item.matricNumber?.split("/").at(-1));

      return Number.isInteger(serial)
        ? Math.max(highest, serial)
        : highest;
    }, 0);

    const nextNumber = String(highestNumber + 1).padStart(4, "0");
    const matricNumber = `${beginning}${nextNumber}`;

    await tx.student.update({
      where: { id: studentId },
      data: { matricNumber },
    });

    return matricNumber;
  });
}

/**
 * New category-based matric number generator.
 * Each student can have one registration per category.
 */
export async function assignCategoryMatricNumber(
  studentId: string,
  category: CourseCategory
) {
  return prisma.$transaction(async (tx) => {
    const student = await tx.student.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        matricNumber: true,
      },
    });

    if (!student) {
      throw new Error("Student record not found.");
    }

    const existingRegistration =
      await tx.categoryRegistration.findUnique({
        where: {
          studentId_category: {
            studentId,
            category,
          },
        },
      });

    if (existingRegistration) {
      return existingRegistration.matricNumber;
    }

    const year = new Date().getFullYear();
    const prefix = categoryPrefixes[category];

    if (!prefix) {
      throw new Error("Invalid student category.");
    }

    const beginning = `NOI/${prefix}/${year}/`;
    const lockKey = `NOI/${prefix}/${year}`;

    await tx.$queryRaw`
      SELECT pg_advisory_xact_lock(hashtext(${lockKey}))::text
    `;

    const existingNumbers = await tx.categoryRegistration.findMany({
      where: {
        category,
        matricNumber: {
          startsWith: beginning,
        },
      },
      select: {
        matricNumber: true,
      },
    });

    const highestNumber = existingNumbers.reduce((highest, item) => {
      const serial = Number(item.matricNumber.split("/").at(-1));

      return Number.isInteger(serial)
        ? Math.max(highest, serial)
        : highest;
    }, 0);

    const nextNumber = String(highestNumber + 1).padStart(4, "0");
    const matricNumber = `${beginning}${nextNumber}`;

    await tx.categoryRegistration.create({
      data: {
        studentId,
        category,
        matricNumber,
      },
    });

    if (!student.matricNumber) {
      await tx.student.updateMany({
        where: {
          id: studentId,
          matricNumber: null,
        },
        data: {
          matricNumber,
        },
      });
    }

    return matricNumber;
  });
}
