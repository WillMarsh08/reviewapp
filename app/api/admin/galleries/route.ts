
import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-auth";
import { supabaseAdmin } from "../../../../lib/supabase-admin";

export async function GET() {
  const isAdmin = await verifyAdminSession();

  if (!isAdmin) {
    return NextResponse.json(
      { error: "Unauthorised" },
      { status: 401 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from("galleries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
  console.error("Loading galleries error:", error);

  return NextResponse.json(
    { error: "Could not load galleries." },
    { status: 500 }
  );
}

  return NextResponse.json({ galleries: data });
}

export async function POST(request: NextRequest) {
  const isAdmin = await verifyAdminSession();

  if (!isAdmin) {
    return NextResponse.json(
      { error: "Unauthorised" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";

    if (!name || name.length > 100) {
      return NextResponse.json(
        { error: "Enter a gallery name (maximum 100 characters)." },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("galleries")
      .insert({ name })
      .select()
      .single();

    if (error) {
      console.error("Gallery creation error:", error);

      return NextResponse.json(
        { error: "Could not create gallery." },
        { status: 500 }
      );
    }

    return NextResponse.json({ gallery: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }
}
