import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Please enter a subject.").max(160),
  message: z
    .string()
    .trim()
    .min(10, "Please enter a message of at least 10 characters.")
    .max(3000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message || "Please check your form details." },
        { status: 400 }
      );
    }

    const { name, email, phone, subject, message } = parsed.data;

    await prisma.contactMessage.create({
      data: {
        name,
        email: email.toLowerCase(),
        phone: phone?.trim() || null,
        subject,
        message,
      },
    });

    return NextResponse.json(
      {
        message:
          "Thank you for reaching out. Your inquiry has been received and our team will respond soon.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Contact form submission error:", error);
    return NextResponse.json(
      { error: "Unable to send your message right now. Please try again." },
      { status: 500 }
    );
  }
}
