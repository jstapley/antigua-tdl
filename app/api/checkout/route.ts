import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase";

function generateRef(): string {
  const d = new Date();
  const date = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `TDL-${date}-${rand}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { fullName, email, phone, rentalCompany, nationality, idType, idNumber, idExpiry, startDate, vehicleCategory, consent } = body;

    if (!fullName || !email || !nationality || !idNumber || !idExpiry || !startDate || !vehicleCategory || !consent) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    const ref = generateRef();
    const expiryDate = new Date(new Date(startDate).getTime() + 90 * 86400000)
      .toISOString().split("T")[0];

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            unit_amount: 3000,
            product_data: {
              name: "Antigua & Barbuda — Temporary Driver's Licence",
              description: `Valid: ${startDate} → ${expiryDate} · Ref: ${ref}`,
            },
          },
          quantity: 1,
        },
      ],
      customer_email: email,
      metadata: { ref, fullName, email, phone, rentalCompany: rentalCompany || "", nationality, vehicleCategory, idType, idNumber, idExpiry, startDate, expiryDate, consent: "true" },
      success_url: `${baseUrl}/success?ref=${ref}`,
      cancel_url: `${baseUrl}/apply`,
    });

    // Create pending record in DB
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
    await supabaseAdmin.from("licenses").insert({
      ref,
      status: "pending",
      full_name: fullName,
      email,
      phone: phone || null,
      rental_company: rentalCompany || null,
      nationality,
      vehicle_category: vehicleCategory,
      id_type: idType,
      id_number: idNumber,
      id_expiry: idExpiry,
      start_date: startDate,
      expiry_date: expiryDate,
      stripe_session_id: session.id,
      consent: true,
      ip_address: ip,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Checkout error:", err);
    return NextResponse.json({ error: "Failed to create checkout session." }, { status: 500 });
  }
}
