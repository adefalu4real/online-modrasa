
import { NextResponse, connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { CourseCategory } from "@/generated/prisma/client";

const validCategories = Object.values(CourseCategory);

export async function GET(request: Request) {
  try {
    // Wait for an incoming request before accessing request.url.
    await connection();

    const { searchParams } = new URL(request.url);
    const categoryParam = searchParams.get("category");

    if (
      categoryParam &&
      !validCategories.includes(categoryParam as CourseCategory)
    ) {
      return NextResponse.json(
        { error: "Invalid subject category." },
        { status: 400 }
      );
    }

    const courses = await prisma.course.findMany({
      where: {
        status: "ACTIVE",
        ...(categoryParam
          ? { category: categoryParam as CourseCategory }
          : {}),
      },
      select: {
        id: true,
        name: true,
        slug: true,
        category: true,
        description: true,
        level: true,
        tutor: true,
        fee: true,
        duration: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json(courses);
  } catch (error) {
    console.error("Failed to fetch available subjects:", error);

    return NextResponse.json(
      { error: "Unable to load available subjects." },
      { status: 500 }
    );
  }
}
