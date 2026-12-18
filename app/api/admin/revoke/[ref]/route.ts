import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(req: Request, { params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;

  if (!ref) return NextResponse.json({ error: "No ref" }, { status: 400 });

  const { error } = await supabaseAdmin
    .from("licenses")
    .update({ status: "revoked", revoke_reason: "Revoked by admin" })
    .eq("ref", ref);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.redirect(new URL("/admin", req.url));
}
