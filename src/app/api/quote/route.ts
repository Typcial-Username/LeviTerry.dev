import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { verifySolution } from "altcha-lib";
import { z } from "zod";
import { getAviationConfig, isEnabled } from "../../../lib/aviation/config";
import { AIRCRAFT_STATUS } from "../../../lib/aviation/content";

// Ferry / contract quote requests. Closed (503) until the ferry or contract
// service is enabled in src/config/aviation.yaml.

export const dynamic = "force-dynamic";

const airportId = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9]{3,4}$/, "Use a 3 or 4 character airport ID");

const QuoteRequest = z.object({
  name: z.string().trim().min(1, "Required").max(120),
  email: z.email("Enter a valid email").max(254),
  tail: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9-]{2,10}$/, "Enter a tail number like N12345"),
  model: z.string().trim().min(1, "Required").max(120),
  departure: airportId,
  destination: airportId,
  earliestDate: z.iso.date("Pick a date"),
  status: z.enum(AIRCRAFT_STATUS.map((s) => s.id) as [string, ...string[]]),
  insurance: z.string().trim().max(4000).optional().default(""),
  operationalControl: z.literal(true, "Required"),
  altcha: z.string().min(1, "Complete the verification"),
});

const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

const fail = (status: number, message: string, fields?: Record<string, string[] | undefined>) =>
  NextResponse.json({ success: false, message, fields }, { status });

export async function POST(req: Request) {
  const config = await getAviationConfig();
  if (!isEnabled(config, "ferry") && !isEnabled(config, "contract")) {
    return fail(503, "Quote requests aren't open yet.");
  }

  const hmacKey = process.env.ALTCHA_HMAC_KEY;
  const { GOOGLE_EMAIL, GOOGLE_APP_PASSWORD, PORTFOLIO_EMAIL } = process.env;
  if (!hmacKey || !GOOGLE_EMAIL || !GOOGLE_APP_PASSWORD || !PORTFOLIO_EMAIL) {
    console.error("[aviation] quote route is missing ALTCHA or email env vars");
    return fail(500, "Quote requests are temporarily unavailable.");
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail(400, "Invalid request.");
  }

  const parsed = QuoteRequest.safeParse(body);
  if (!parsed.success) {
    return fail(400, "Please check the highlighted fields.", z.flattenError(parsed.error).fieldErrors);
  }
  const q = parsed.data;

  if (!(await verifySolution(q.altcha, hmacKey))) {
    return fail(400, "Verification failed. Please try again.");
  }

  const status = AIRCRAFT_STATUS.find((s) => s.id === q.status)?.label ?? q.status;
  const route = `${q.departure.toUpperCase()} → ${q.destination.toUpperCase()}`;
  const rows: [string, string][] = [
    ["Name", q.name],
    ["Email", q.email],
    ["Tail number", q.tail.toUpperCase()],
    ["Make and model", q.model],
    ["Route", route],
    ["Earliest date", q.earliestDate],
    ["Aircraft status", status],
    ["Insurance requirements", q.insurance || "(none given)"],
    ["Operational control", "Confirmed by requester"],
  ];

  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: GOOGLE_EMAIL, pass: GOOGLE_APP_PASSWORD },
    });
    await transporter.sendMail({
      from: `"Quote request" <${GOOGLE_EMAIL}>`,
      to: PORTFOLIO_EMAIL,
      replyTo: q.email,
      subject: `Quote request: ${q.tail.toUpperCase()} ${route}`,
      text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
      html: rows
        .map(([k, v]) => `<p><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v).replace(/\n/g, "<br>")}</p>`)
        .join(""),
    });
  } catch (err) {
    console.error("[aviation] quote email failed:", err);
    return fail(502, "Your request couldn't be sent. Please try again shortly.");
  }

  return NextResponse.json({ success: true });
}
