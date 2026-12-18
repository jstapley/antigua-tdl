import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendLicenseEmail({
  to,
  name,
  ref,
  pdfBuffer,
  expiryDate,
}: {
  to: string;
  name: string;
  ref: string;
  pdfBuffer: Buffer;
  expiryDate: string;
}) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

  await resend.emails.send({
    from: process.env.RESEND_FROM!,
    to,
    subject: `Your Temporary Driver's Licence — ${ref}`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto;padding:40px 24px;color:#1A1A1A;">
        <div style="background:#006B3C;padding:24px 32px;border-radius:12px 12px 0 0;">
          <h1 style="color:#fff;font-size:20px;margin:0;font-weight:700;">Antigua &amp; Barbuda</h1>
          <p style="color:#ffffff99;font-size:13px;margin:4px 0 0;">Temporary Driver's Licence — Pilot Programme</p>
        </div>
        <div style="background:#fff;border:1px solid #E5E7EB;border-top:none;border-radius:0 0 12px 12px;padding:32px;">
          <p style="font-size:16px;margin:0 0 16px;">Dear <strong>${name}</strong>,</p>
          <p style="font-size:15px;line-height:1.6;margin:0 0 24px;">Your Temporary Driver's Licence has been issued and is attached to this email as a PDF. Please save it to your device or print it before driving.</p>

          <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
            <tr style="border-bottom:1px solid #E5E7EB;">
              <td style="padding:10px 0;font-size:12px;color:#6B7280;text-transform:uppercase;font-weight:600;width:160px;">Reference</td>
              <td style="padding:10px 0;font-size:15px;font-weight:700;color:#1A1A1A;">${ref}</td>
            </tr>
            <tr style="border-bottom:1px solid #E5E7EB;">
              <td style="padding:10px 0;font-size:12px;color:#6B7280;text-transform:uppercase;font-weight:600;">Valid Until</td>
              <td style="padding:10px 0;font-size:15px;color:#1A1A1A;">${expiryDate}</td>
            </tr>
          </table>

          <p style="font-size:14px;color:#6B7280;line-height:1.6;margin:0 0 24px;">You can verify your licence at any time by visiting:<br/>
            <a href="${baseUrl}/verify/${ref}" style="color:#006B3C;">${baseUrl}/verify/${ref}</a>
          </p>

          <div style="background:#FEF3C7;border:1px solid #FCD34D;border-radius:8px;padding:16px;font-size:13px;color:#92400E;line-height:1.5;">
            <strong>Pilot Programme Notice:</strong> This licence is issued under a pilot programme and is intended for demonstration purposes. It is not yet a government instrument.
          </div>
        </div>
      </div>
    `,
    attachments: [
      {
        filename: `TDL-${ref}.pdf`,
        content: pdfBuffer,
      },
    ],
  });
}
