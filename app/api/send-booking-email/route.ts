import { NextResponse } from "next/server";
import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;

const resend = resendApiKey ? new Resend(resendApiKey) : null;

export async function POST(request: Request) {
  try {
    if (!resend) {
      console.error("RESEND_API_KEY is not configured");
      return NextResponse.json(
        { error: "Email service not configured" },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { dateDisplay, time, firstName, lastName, email } = body ?? {};

    if (!dateDisplay || !time || !firstName || !lastName || !email) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const toAddress =
      process.env.BOOKING_TO_EMAIL && process.env.BOOKING_TO_EMAIL.length > 0
        ? process.env.BOOKING_TO_EMAIL
        : email;

    const fromAddress =
      process.env.BOOKING_FROM_EMAIL ||
      "Meeting Scheduler <no-reply@example.com>";

    const result = await resend.emails.send({
      from:
        fromAddress,
      to: toAddress,
      subject: `New meeting booked with ${firstName} ${lastName}`,
      html: `
        <h2>New meeting booked</h2>
        <p><strong>Name:</strong> ${firstName} ${lastName}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Date / time:</strong> ${dateDisplay} ${time}</p>
      `,
    });

    return NextResponse.json({
      ok: true,
      to: toAddress,
      from: fromAddress,
      result,
    });
  } catch (error) {
    console.error("Error sending booking email", error);
    return NextResponse.json(
      { error: "Failed to send email", details: String(error) },
      { status: 500 }
    );
  }
}

