import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { fetchRates } from "@/lib/api/frankfurter";

function verifyCronAuth(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const authHeader = request.headers.get("authorization") || "";
  const expected = `Bearer ${secret}`;
  if (authHeader.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(authHeader), Buffer.from(expected));
}

export async function GET(request: NextRequest) {
  if (!verifyCronAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await fetchRates("USD");
    return NextResponse.json({
      success: true,
      currencies: Object.keys(data.rates).length,
      date: data.date,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to refresh rates" },
      { status: 500 }
    );
  }
}
