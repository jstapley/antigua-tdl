import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase";
import { generateLicensePdf } from "@/lib/pdf";
import { sendLicenseEmail } from "@/lib/email";
import type Stripe from "stripe";

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    console.error("Webhook signature error:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  const meta = session.metadata!;
  const ref = meta.ref;

  try {
    // Check not already processed
    const { data: existing } = await supabaseAdmin
      .from("licenses")
      .select("status")
      .eq("ref", ref)
      .single();

    if (existing?.status === "issued") {
      return NextResponse.json({ received: true });
    }

    // Generate PDF
    const issueDate = new Date().toLocaleDateString("en-GB", {
      day: "numeric", month: "long", year: "numeric",
    });
    const expiryFormatted = new Date(meta.expiryDate).toLocaleDateString("en-GB", {
      day: "numeric", month: "long", year: "numeric",
    });
    const startFormatted = new Date(meta.startDate).toLocaleDateString("en-GB", {
      day: "numeric", month: "long", year: "numeric",
    });

    const pdfBuffer = await generateLicensePdf({
      ref,
      name: meta.fullName,
      nationality: meta.nationality,
      idNumber: meta.idNumber,
      idType: meta.idType,
      issueDate,
      expiryDate: expiryFormatted,
      startDate: startFormatted,
      rentalCompany: meta.rentalCompany || undefined,
      vehicleCategory: meta.vehicleCategory || undefined,
    });

    // Upload PDF to Supabase Storage
    const pdfPath = `licenses/${ref}.pdf`;
    await supabaseAdmin.storage
      .from("tdl-documents")
      .upload(pdfPath, pdfBuffer, { contentType: "application/pdf", upsert: true });

    // Update DB record
    await supabaseAdmin.from("licenses").update({
      status: "issued",
      stripe_payment_intent: session.payment_intent as string,
      paid_at: new Date().toISOString(),
      pdf_url: pdfPath,
    }).eq("ref", ref);

    // Send email
    await sendLicenseEmail({
      to: meta.email,
      name: meta.fullName,
      ref,
      pdfBuffer,
      expiryDate: expiryFormatted,
    });

    console.log(`TDL issued: ${ref} → ${meta.email}`);
    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Webhook processing error:", err);
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
}
