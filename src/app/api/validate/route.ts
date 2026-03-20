import { NextRequest, NextResponse } from "next/server";
import { validateVATNumber } from "@/lib/api/vatcomply";

export async function GET(request: NextRequest) {
  const vatNumber = request.nextUrl.searchParams.get("vat_number");

  if (!vatNumber || vatNumber.length < 4) {
    return NextResponse.json(
      { error: "Please provide a valid VAT number (e.g., DE123456789)" },
      { status: 400 }
    );
  }

  try {
    const result = await validateVATNumber(vatNumber.toUpperCase());
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        valid: false,
        countryCode: vatNumber.substring(0, 2),
        vatNumber,
        error: "Validation service temporarily unavailable. Please try again in a few minutes.",
      },
      { status: 503 }
    );
  }
}
