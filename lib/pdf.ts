import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import QRCode from "qrcode";

export async function generateLicensePdf({
  ref,
  name,
  nationality,
  idNumber,
  idType,
  issueDate,
  expiryDate,
  startDate,
}: {
  ref: string;
  name: string;
  nationality: string;
  idNumber: string;
  idType: string;
  issueDate: string;
  expiryDate: string;
  startDate: string;
}): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]); // A4

  const helveticaBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const helvetica = await doc.embedFont(StandardFonts.Helvetica);

  const green = rgb(0, 0.42, 0.235);   // #006B3C
  const red   = rgb(0.808, 0.067, 0.149); // #CE1126
  const dark  = rgb(0.1, 0.1, 0.1);
  const mid   = rgb(0.42, 0.44, 0.50);
  const white = rgb(1, 1, 1);
  const lightGray = rgb(0.96, 0.97, 0.98);

  const { width, height } = page.getSize();
  const margin = 48;

  // ── Header banner ────────────────────────────────────────────
  page.drawRectangle({ x: 0, y: height - 110, width, height: 110, color: green });

  page.drawText("ANTIGUA & BARBUDA", {
    x: margin, y: height - 46,
    font: helveticaBold, size: 22, color: white,
  });
  page.drawText("TEMPORARY DRIVER'S LICENCE", {
    x: margin, y: height - 68,
    font: helveticaBold, size: 14, color: rgb(1, 1, 1),
    opacity: 0.85,
  });
  page.drawText("PILOT PROGRAMME", {
    x: margin, y: height - 88,
    font: helvetica, size: 10, color: rgb(1, 1, 1),
    opacity: 0.6,
  });

  // Ref badge top-right
  page.drawText(`REF: ${ref}`, {
    x: width - margin - 160, y: height - 60,
    font: helveticaBold, size: 12, color: white,
  });

  // ── Status bar ───────────────────────────────────────────────
  page.drawRectangle({ x: 0, y: height - 136, width, height: 26, color: red });
  page.drawText("VALID — PLEASE CARRY THIS LICENCE WHILE DRIVING", {
    x: margin, y: height - 128,
    font: helveticaBold, size: 10, color: white,
  });

  // ── QR code ──────────────────────────────────────────────────
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://antigua-tdl.vercel.app";
  const qrDataUrl = await QRCode.toDataURL(`${baseUrl}/verify/${ref}`, {
    width: 150, margin: 1,
  });
  const qrImageBytes = Buffer.from(qrDataUrl.split(",")[1], "base64");
  const qrImage = await doc.embedPng(qrImageBytes);
  page.drawImage(qrImage, { x: width - margin - 130, y: height - 310, width: 130, height: 130 });
  page.drawText("Scan to verify", {
    x: width - margin - 112, y: height - 326,
    font: helvetica, size: 9, color: mid,
  });

  // ── Licence details ──────────────────────────────────────────
  const col1 = margin;
  let y = height - 180;
  const lineH = 36;

  const field = (label: string, value: string, yPos: number) => {
    page.drawText(label.toUpperCase(), {
      x: col1, y: yPos + 14,
      font: helvetica, size: 9, color: mid,
    });
    page.drawText(value, {
      x: col1, y: yPos,
      font: helveticaBold, size: 14, color: dark,
    });
  };

  field("Full Name", name, y); y -= lineH;
  field("Nationality", nationality, y); y -= lineH;
  field(`${idType === "passport" ? "Passport" : "Home Licence"} Number`, idNumber, y); y -= lineH;

  // Dates row
  const col2 = width / 2 - 20;
  field("Valid From", startDate, y);
  field("Valid Until", expiryDate, col2 + (y - (height - 180 - lineH * 3)));
  // simpler: draw both dates side by side at y
  page.drawText("VALID FROM", { x: col1, y: y + 14, font: helvetica, size: 9, color: mid });
  page.drawText(startDate,    { x: col1, y: y,      font: helveticaBold, size: 14, color: dark });
  page.drawText("VALID UNTIL", { x: col1 + 180, y: y + 14, font: helvetica, size: 9, color: mid });
  page.drawText(expiryDate,    { x: col1 + 180, y: y,      font: helveticaBold, size: 14, color: green });
  y -= lineH;

  field("Issue Date", issueDate, y); y -= lineH;

  // ── Divider ──────────────────────────────────────────────────
  page.drawLine({ start: { x: margin, y: y + 10 }, end: { x: width - margin, y: y + 10 }, thickness: 1, color: rgb(0.9, 0.9, 0.9) });
  y -= 20;

  // ── Conditions box ───────────────────────────────────────────
  page.drawRectangle({ x: margin, y: y - 110, width: width - margin * 2, height: 120, color: lightGray, borderColor: rgb(0.88, 0.89, 0.9), borderWidth: 1 });

  page.drawText("CONDITIONS", { x: margin + 16, y: y - 10, font: helveticaBold, size: 10, color: green });
  const conditions = [
    "1. This licence is valid for 90 days from the start date shown above.",
    "2. The holder must carry this licence at all times while driving in Antigua & Barbuda.",
    "3. This licence is issued under a pilot programme and may be subject to verification.",
    "4. The licence is non-transferable and non-refundable.",
    "5. Any misrepresentation of information is an offence under applicable law.",
  ];
  conditions.forEach((c, i) => {
    page.drawText(c, { x: margin + 16, y: y - 28 - i * 16, font: helvetica, size: 9, color: dark });
  });

  y -= 130;

  // ── Footer ───────────────────────────────────────────────────
  page.drawRectangle({ x: 0, y: 0, width, height: 48, color: green });
  page.drawText("Verify this licence online:", { x: margin, y: 28, font: helvetica, size: 9, color: rgb(1,1,1), opacity: 0.7 });
  page.drawText(`${baseUrl}/verify/${ref}`, { x: margin, y: 14, font: helveticaBold, size: 10, color: white });
  page.drawText("Pilot Programme — Not a Government Instrument", { x: width - margin - 280, y: 18, font: helvetica, size: 8, color: rgb(1,1,1), opacity: 0.5 });

  const pdfBytes = await doc.save();
  return Buffer.from(pdfBytes);
}
