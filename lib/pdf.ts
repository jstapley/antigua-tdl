import { PDFDocument, rgb, StandardFonts, degrees } from "pdf-lib";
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
  rentalCompany,
  vehicleCategory,
  amountUsd = 30,
}: {
  ref: string;
  name: string;
  nationality: string;
  idNumber: string;
  idType: string;
  issueDate: string;
  expiryDate: string;
  startDate: string;
  rentalCompany?: string;
  vehicleCategory?: string;
  amountUsd?: number;
}): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]); // A4

  const bold    = await doc.embedFont(StandardFonts.HelveticaBold);
  const regular = await doc.embedFont(StandardFonts.Helvetica);

  const navy       = rgb(0.08, 0.17, 0.44);   // #152C71
  const red        = rgb(0.78, 0.063, 0.18);   // #C81030
  const gold       = rgb(0.96, 0.65, 0.14);    // #F5A624
  const white      = rgb(1, 1, 1);
  const dark       = rgb(0.08, 0.08, 0.10);
  const borderBlue = rgb(0.63, 0.76, 0.90);
  const fillBlue   = rgb(0.90, 0.95, 0.99);
  const midGray    = rgb(0.55, 0.57, 0.62);
  const lineGray   = rgb(0.88, 0.90, 0.94);

  const W = 595;
  const H = 842;

  // ── OUTER DOUBLE BORDER ──────────────────────────────────────────
  page.drawRectangle({
    x: 12, y: 12, width: W - 24, height: H - 24,
    color: white, borderColor: navy, borderWidth: 2.5,
  });
  page.drawRectangle({
    x: 20, y: 20, width: W - 40, height: H - 40,
    borderColor: borderBlue, borderWidth: 0.6,
  });

  // Corner ornaments
  const cornSz = 7;
  ([
    [20, H - 20 - cornSz],
    [W - 20 - cornSz, H - 20 - cornSz],
    [20, 20],
    [W - 20 - cornSz, 20],
  ] as [number, number][]).forEach(([cx, cy]) => {
    page.drawRectangle({ x: cx, y: cy, width: cornSz, height: cornSz, color: navy });
  });

  // ── SUBTLE DIAGONAL WATERMARK ────────────────────────────────────
  page.drawText("ANTIGUA & BARBUDA", {
    x: 55, y: 220,
    font: bold, size: 72,
    color: navy, opacity: 0.025,
    rotate: degrees(35),
  });

  // ── CREST (stylised circular emblem) ────────────────────────────
  const crestCX = W / 2;
  const crestCY = 782;
  const crestR  = 38;

  page.drawCircle({ x: crestCX, y: crestCY, size: crestR + 4, color: gold });
  page.drawCircle({ x: crestCX, y: crestCY, size: crestR,     color: navy });
  page.drawCircle({ x: crestCX, y: crestCY, size: crestR - 6, color: rgb(0.92, 0.95, 1) });

  const cl1 = "ANTIGUA";
  const cl2 = "& BARBUDA";
  page.drawText(cl1, { x: crestCX - bold.widthOfTextAtSize(cl1, 8) / 2, y: crestCY + 3,  font: bold, size: 8, color: navy });
  page.drawText(cl2, { x: crestCX - bold.widthOfTextAtSize(cl2, 7) / 2, y: crestCY - 9,  font: bold, size: 7, color: navy });

  // ── GOVERNMENT HEADER TEXT ───────────────────────────────────────
  const govText = "GOVERNMENT OF ANTIGUA AND BARBUDA";
  const govSize = 13;
  page.drawText(govText, {
    x: (W - bold.widthOfTextAtSize(govText, govSize)) / 2, y: 724,
    font: bold, size: govSize, color: navy,
  });

  // ── DECORATIVE LINES WITH GOLD STAR ─────────────────────────────
  const dLineY = 703;
  page.drawLine({ start: { x: 42, y: dLineY },  end: { x: 277, y: dLineY }, thickness: 1.75, color: red });
  page.drawLine({ start: { x: 318, y: dLineY }, end: { x: 553, y: dLineY }, thickness: 1.75, color: red });
  page.drawCircle({ x: W / 2, y: dLineY, size: 9, color: gold });
  page.drawCircle({ x: W / 2, y: dLineY, size: 5, color: rgb(0.95, 0.75, 0.05) });

  // ── TITLE BANNER ─────────────────────────────────────────────────
  page.drawRectangle({ x: 32, y: 655, width: W - 64, height: 38, color: navy });
  const titleText = "Temporary Visitor Driving Licence";
  page.drawText(titleText, {
    x: (W - bold.widthOfTextAtSize(titleText, 15.5)) / 2, y: 668,
    font: bold, size: 15.5, color: white,
  });

  // ── FIELD DRAWING UTILITY ────────────────────────────────────────
  const colLeft  = 38;
  const colRight = W - 38;
  const boxX     = 192;
  const boxW     = colRight - boxX;
  const boxH     = 22;

  let curY = 631; // top of first row (pdf-lib coords: higher = higher on page)

  const drawRow = (
    labelLines: string[],
    value: string,
    rH: number,
    opts?: {
      highlighted?: boolean;
      valueColor?: ReturnType<typeof rgb>;
      valueBold?: boolean;
      valueFontSize?: number;
    }
  ) => {
    const topPad    = (rH - boxH) / 2;
    const boxBottom = curY - topPad - boxH;
    const boxCenter = boxBottom + boxH / 2;

    // Label lines centred with box
    const totalLabelH  = (labelLines.length - 1) * 13;
    const labelStartY  = boxCenter + totalLabelH / 2 + 5;
    labelLines.forEach((line, i) => {
      page.drawText(line, {
        x: colLeft, y: labelStartY - i * 13,
        font: bold, size: 10, color: dark,
      });
    });

    // Box fill + border
    if (opts?.highlighted) {
      page.drawRectangle({ x: boxX, y: boxBottom, width: boxW, height: boxH, color: fillBlue, borderColor: navy,       borderWidth: 1.75 });
    } else {
      page.drawRectangle({ x: boxX, y: boxBottom, width: boxW, height: boxH, color: white,   borderColor: borderBlue, borderWidth: 1    });
    }

    // Value text
    if (value) {
      page.drawText(value, {
        x: boxX + 10, y: boxBottom + 6,
        font: opts?.valueBold ? bold : regular,
        size: opts?.valueFontSize ?? 11,
        color: opts?.valueColor ?? dark,
      });
    }

    // Row divider
    page.drawLine({
      start: { x: colLeft, y: curY - rH },
      end:   { x: colRight, y: curY - rH },
      thickness: 0.4, color: lineGray,
    });

    curY -= rH;
  };

  // ── QR CODE ───────────────────────────────────────────────────────
  const baseUrl   = process.env.NEXT_PUBLIC_BASE_URL || "https://antigua-tdl.vercel.app";
  const qrDataUrl = await QRCode.toDataURL(`${baseUrl}/verify/${ref}`, { width: 160, margin: 1 });
  const qrBytes   = Buffer.from(qrDataUrl.split(",")[1], "base64");
  const qrImage   = await doc.embedPng(qrBytes);

  // EC$ conversion: 1 USD ≈ 2.70 XCD
  const ecAmount = (amountUsd * 2.70).toFixed(2);

  // ── DRAW FORM FIELDS ──────────────────────────────────────────────
  drawRow(["Licence holder –"],                              name,                40);
  drawRow(["Permit number –"],                               ref,                 40);
  drawRow(["Name of Rental", "company (if applicable) –"],  rentalCompany || "", 50);
  drawRow(["Country of original", "licence –"],             nationality,         50);
  drawRow(["Vehicle category –"],                            vehicleCategory || "", 40);

  // ── VERIFICATION QR ROW (manual) ─────────────────────────────────
  const qrRH          = 115;
  const qrSize        = 72;
  const qrSidePad     = 10;
  const qrTopPad      = 10;
  const qrBottomPad   = 22;
  const qrBoxH2       = qrTopPad + qrSize + qrBottomPad; // 104
  const qrBoxW2       = qrSidePad + qrSize + qrSidePad;  //  92
  const qrRowTopPad   = Math.floor((qrRH - qrBoxH2) / 2); //   5
  const qrBoxLeft     = colRight - qrBoxW2;
  const qrBoxBottom   = curY - qrRowTopPad - qrBoxH2;
  const qrBoxCenter   = qrBoxBottom + qrBoxH2 / 2;

  // Label
  page.drawText("Verification QR –", {
    x: colLeft, y: qrBoxCenter + 5,
    font: bold, size: 10, color: dark,
  });

  // QR bordered box
  page.drawRectangle({
    x: qrBoxLeft, y: qrBoxBottom,
    width: qrBoxW2, height: qrBoxH2,
    color: white, borderColor: borderBlue, borderWidth: 1,
  });

  // QR image
  page.drawImage(qrImage, {
    x: qrBoxLeft + qrSidePad,
    y: qrBoxBottom + qrBottomPad,
    width: qrSize, height: qrSize,
  });

  // "Scan to verify" caption
  const scanText = "Scan to verify";
  const scanW    = regular.widthOfTextAtSize(scanText, 7.5);
  page.drawText(scanText, {
    x: qrBoxLeft + (qrBoxW2 - scanW) / 2,
    y: qrBoxBottom + 10,
    font: regular, size: 7.5, color: midGray,
  });

  // Row divider
  page.drawLine({
    start: { x: colLeft, y: curY - qrRH },
    end:   { x: colRight, y: curY - qrRH },
    thickness: 0.4, color: lineGray,
  });
  curY -= qrRH;

  // ── REMAINING FIELDS ──────────────────────────────────────────────
  drawRow(["Valid from –"],        startDate,          40);
  drawRow(["Valid until –"],       expiryDate,         40);
  drawRow(["Fee paid –"],          `EC$${ecAmount}`,   40, {
    highlighted: true, valueColor: navy, valueBold: true, valueFontSize: 12.5,
  });
  drawRow(["Issuing authority –"], "",                 40);

  // ── DISCLAIMER BOX ───────────────────────────────────────────────
  const discTop    = curY - 20;
  const discH      = 30;
  const discBottom = discTop - discH;

  page.drawRectangle({
    x: 32, y: discBottom,
    width: W - 64, height: discH,
    color: white, borderColor: red, borderWidth: 1.75,
  });

  const discText = "Valid only when accompanied by the original overseas driving licence.";
  page.drawText(discText, {
    x: (W - bold.widthOfTextAtSize(discText, 9)) / 2,
    y: discBottom + 10,
    font: bold, size: 9, color: red,
  });

  // ── SMALL FOOTER ──────────────────────────────────────────────────
  const footerY = discBottom - 14;
  page.drawText(`Verify at: ${baseUrl}/verify/${ref}`, {
    x: colLeft, y: footerY,
    font: regular, size: 7, color: midGray,
  });

  const issuedText = `Issued: ${issueDate}`;
  page.drawText(issuedText, {
    x: colRight - regular.widthOfTextAtSize(issuedText, 7),
    y: footerY,
    font: regular, size: 7, color: midGray,
  });

  const pdfBytes = await doc.save();
  return Buffer.from(pdfBytes);
}
