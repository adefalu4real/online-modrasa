import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth/admin";

function isValidTime(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const schedules = await prisma.classSchedule.findMany({
      include: {
        course: {
          select: {
            id: true,
            name: true,
            category: true,
            tutor: true,
          },
        },
      },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
    });

    return NextResponse.json({ schedules });
  } catch (error) {
    console.error("Fetch schedules error:", error);
    return NextResponse.json(
      { error: "Failed to load class schedules." },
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
    const dayOfWeek = Number(body.dayOfWeek);
    const startTime = String(body.startTime ?? "").trim();
    const endTime = body.endTime ? String(body.endTime).trim() : null;
    const courseId = body.courseId ? String(body.courseId).trim() : null;
    const tutor = body.tutor ? String(body.tutor).trim() : null;
    const meetingLink = body.meetingLink
      ? String(body.meetingLink).trim()
      : null;
    const notes = body.notes ? String(body.notes).trim() : null;
    const isActive = body.isActive === undefined ? true : Boolean(body.isActive);

    if (!title) {
      return NextResponse.json(
        { error: "Class title is required." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
      return NextResponse.json(
        { error: "Select a valid day of the week." },
        { status: 400 }
      );
    }

    if (!isValidTime(startTime)) {
      return NextResponse.json(
        { error: "Start time must be in HH:MM format." },
        { status: 400 }
      );
    }

    if (endTime && !isValidTime(endTime)) {
      return NextResponse.json(
        { error: "End time must be in HH:MM format." },
        { status: 400 }
      );
    }

    const schedule = await prisma.classSchedule.create({
      data: {
        title,
        courseId: courseId || null,
        tutor,
        dayOfWeek,
        startTime,
        endTime,
        meetingLink,
        notes,
        isActive,
      },
      include: {
        course: {
          select: {
            id: true,
            name: true,
            category: true,
            tutor: true,
          },
        },
      },
    });

    return NextResponse.json(
      { message: "Class schedule created.", schedule },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create schedule error:", error);
    return NextResponse.json(
      { error: "Failed to create class schedule." },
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
        { error: "Schedule ID is required." },
        { status: 400 }
      );
    }

    const data: Record<string, unknown> = {};

    if (body.title !== undefined) {
      const title = String(body.title).trim();
      if (!title) {
        return NextResponse.json(
          { error: "Class title cannot be empty." },
          { status: 400 }
        );
      }
      data.title = title;
    }

    if (body.dayOfWeek !== undefined) {
      const dayOfWeek = Number(body.dayOfWeek);
      if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
        return NextResponse.json(
          { error: "Select a valid day of the week." },
          { status: 400 }
        );
      }
      data.dayOfWeek = dayOfWeek;
    }

    if (body.startTime !== undefined) {
      const startTime = String(body.startTime).trim();
      if (!isValidTime(startTime)) {
        return NextResponse.json(
          { error: "Start time must be in HH:MM format." },
          { status: 400 }
        );
      }
      data.startTime = startTime;
    }

    if (body.endTime !== undefined) {
      const endTime = body.endTime ? String(body.endTime).trim() : null;
      if (endTime && !isValidTime(endTime)) {
        return NextResponse.json(
          { error: "End time must be in HH:MM format." },
          { status: 400 }
        );
      }
      data.endTime = endTime;
    }

    if (body.courseId !== undefined) {
      data.courseId = body.courseId ? String(body.courseId).trim() : null;
    }

    if (body.tutor !== undefined) {
      data.tutor = body.tutor ? String(body.tutor).trim() : null;
    }

    if (body.meetingLink !== undefined) {
      data.meetingLink = body.meetingLink
        ? String(body.meetingLink).trim()
        : null;
    }

    if (body.notes !== undefined) {
      data.notes = body.notes ? String(body.notes).trim() : null;
    }

    if (body.isActive !== undefined) {
      data.isActive = Boolean(body.isActive);
    }

    const schedule = await prisma.classSchedule.update({
      where: { id },
      data,
      include: {
        course: {
          select: {
            id: true,
            name: true,
            category: true,
            tutor: true,
          },
        },
      },
    });

    return NextResponse.json({
      message: "Class schedule updated.",
      schedule,
    });
  } catch (error) {
    console.error("Update schedule error:", error);
    return NextResponse.json(
      { error: "Failed to update class schedule." },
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
        { error: "Schedule ID is required." },
        { status: 400 }
      );
    }

    await prisma.classSchedule.delete({ where: { id } });

    return NextResponse.json({ message: "Class schedule removed." });
  } catch (error) {
    console.error("Delete schedule error:", error);
    return NextResponse.json(
      { error: "Failed to delete class schedule." },
      { status: 500 }
    );
  }
}
