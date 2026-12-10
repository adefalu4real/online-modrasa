import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth/admin";
import { CourseCategory } from "@/generated/prisma/client";

const validCategories = Object.values(CourseCategory);

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const announcements = await prisma.announcement.findMany({
      orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ announcements });
  } catch (error) {
    console.error("Fetch announcements error:", error);
    return NextResponse.json(
      { error: "Failed to fetch announcements." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const title = String(body.title ?? "").trim();
    const content = String(body.body ?? "").trim();
    const category = body.category || null;
    const pinned = Boolean(body.pinned);
    const isPublished =
      body.isPublished === undefined ? true : Boolean(body.isPublished);

    if (!title || !content) {
      return NextResponse.json(
        { error: "Announcement title and message are required." },
        { status: 400 }
      );
    }

    if (
      category !== null &&
      !validCategories.includes(category as CourseCategory)
    ) {
      return NextResponse.json(
        { error: "Invalid category filter." },
        { status: 400 }
      );
    }

    const announcement = await prisma.announcement.create({
      data: {
        title,
        body: content,
        category: category as CourseCategory | null,
        pinned,
        isPublished,
      },
    });

    return NextResponse.json(
      { message: "Announcement published.", announcement },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create announcement error:", error);
    return NextResponse.json(
      { error: "Failed to create announcement." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = String(body.id ?? "").trim();

    if (!id) {
      return NextResponse.json(
        { error: "Announcement ID is required." },
        { status: 400 }
      );
    }

    const data: Record<string, unknown> = {};

    if (body.title !== undefined) {
      const title = String(body.title).trim();
      if (!title) {
        return NextResponse.json(
          { error: "Title cannot be empty." },
          { status: 400 }
        );
      }
      data.title = title;
    }

    if (body.body !== undefined) {
      const content = String(body.body).trim();
      if (!content) {
        return NextResponse.json(
          { error: "Message cannot be empty." },
          { status: 400 }
        );
      }
      data.body = content;
    }

    if (body.category !== undefined) {
      const category = body.category || null;
      if (
        category !== null &&
        !validCategories.includes(category as CourseCategory)
      ) {
        return NextResponse.json(
          { error: "Invalid category." },
          { status: 400 }
        );
      }
      data.category = category;
    }

    if (body.pinned !== undefined) data.pinned = Boolean(body.pinned);
    if (body.isPublished !== undefined)
      data.isPublished = Boolean(body.isPublished);

    const announcement = await prisma.announcement.update({
      where: { id },
      data,
    });

    return NextResponse.json({
      message: "Announcement updated.",
      announcement,
    });
  } catch (error) {
    console.error("Update announcement error:", error);
    return NextResponse.json(
      { error: "Failed to update announcement." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = String(body.id ?? "").trim();

    if (!id) {
      return NextResponse.json(
        { error: "Announcement ID is required." },
        { status: 400 }
      );
    }

    await prisma.announcement.delete({ where: { id } });

    return NextResponse.json({ message: "Announcement deleted." });
  } catch (error) {
    console.error("Delete announcement error:", error);
    return NextResponse.json(
      { error: "Failed to delete announcement." },
      { status: 500 }
    );
  }
}
