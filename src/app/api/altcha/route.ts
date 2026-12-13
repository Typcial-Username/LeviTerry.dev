import { NextResponse } from "next/server";
import { createChallenge } from "altcha-lib";

// Issues ALTCHA proof-of-work challenges for the quote form.

export const dynamic = "force-dynamic";

export async function GET() {
  const hmacKey = process.env.ALTCHA_HMAC_KEY;
  if (!hmacKey) {
    console.error("[aviation] ALTCHA_HMAC_KEY is not set");
    return NextResponse.json({ error: "Verification unavailable" }, { status: 500 });
  }

  const challenge = await createChallenge({
    hmacKey,
    maxNumber: 100_000,
    expires: new Date(Date.now() + 10 * 60 * 1000),
  });
  return NextResponse.json(challenge, { headers: { "Cache-Control": "no-store" } });
}
