import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { createAdminSession } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  try {
    // Only accept requests from this website's own origin.
    const origin = request.headers.get("origin");

    if (origin && origin !== request.nextUrl.origin) {
      return NextResponse.json(
        { error: "Invalid request origin." },
        { status: 403 }
      );
    }

    const { password } = await request.json();

    if (typeof password !== "string" || !process.env.GALLERY_ADMIN_PASSWORD) {
      return NextResponse.json(
        { error: "Invalid password." },
        { status: 401 }
      );
    }

    const submitted = Buffer.from(password);
    const expected = Buffer.from(process.env.GALLERY_ADMIN_PASSWORD);

    const passwordMatches =
      submitted.length === expected.length &&
      timingSafeEqual(submitted, expected);

    if (!passwordMatches) {
      return NextResponse.json(
        { error: "Incorrect password." },
        { status: 401 }
      );
    }

    await createAdminSession();

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to log in. Please try again." },
      { status: 500 }
    );
  }
}