import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";

// Contact form in the sidebar. Body: { data: { name, email, message } }.

const ContactRequest = z.object({
  data: z.object({
    name: z.string().trim().min(1).max(120),
    email: z.email().max(254),
    message: z.string().trim().min(1).max(5000),
  }),
});

type Data = {
  message?: string;
  success: boolean;
};

const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

const respond = (status: number, body: Data) => NextResponse.json<Data>(body, { status });

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return respond(400, { message: "Invalid JSON body", success: false });
  }

  const parsed = ContactRequest.safeParse(body);
  if (!parsed.success) {
    return respond(400, {
      message: 'Missing or invalid "name", "email" or "message" field',
      success: false,
    });
  }
  const { name, email, message } = parsed.data.data;

  const { GOOGLE_EMAIL, GOOGLE_APP_PASSWORD, PORTFOLIO_EMAIL } = process.env;
  if (!GOOGLE_EMAIL || !GOOGLE_APP_PASSWORD || !PORTFOLIO_EMAIL) {
    console.error("[contact] missing email env vars");
    return respond(500, { message: "Contact form is unavailable", success: false });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: GOOGLE_EMAIL, pass: GOOGLE_APP_PASSWORD },
    });

    // Display names can't carry quotes or line breaks into the header.
    const displayName = name.replace(/["\r\n]/g, "");

    await transporter.sendMail({
      from: `"${displayName}" <${GOOGLE_EMAIL}>`,
      replyTo: email,
      to: PORTFOLIO_EMAIL,
      subject: `New message from ${displayName} via contact form`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      html: `<p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Message:</strong></p>
        <p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>`,
    });
  } catch (error) {
    console.error("[contact] send failed:", error);
    return respond(500, { message: "Failed to send email", success: false });
  }

  return respond(200, { message: "Email sent successfully", success: true });
}
