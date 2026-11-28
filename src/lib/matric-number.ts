
import { prisma } from "@/lib/prisma";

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

export async function assignMatricNumber(
  studentId: string,
  course: string
) {
  return prisma.$transaction(async (tx) => {
    // Check whether this student already has a matric number.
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

    // Prevent two students from receiving the same serial number.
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
      return Number.isInteger(serial) ? Math.max(highest, serial) : highest;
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
