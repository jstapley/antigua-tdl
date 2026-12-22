import { supabaseAdmin } from "@/lib/supabase";
import Link from "next/link";

export const instant = false;

interface License {
  ref: string;
  status: string;
  full_name: string;
  nationality: string;
  id_type: string;
  id_number: string;
  start_date: string;
  expiry_date: string;
  paid_at: string;
}

function fmt(d: string) {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export default async function VerifyPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;

  const { data: license, error } = await supabaseAdmin
    .from("licenses")
    .select("ref,status,full_name,nationality,id_type,id_number,start_date,expiry_date,paid_at")
    .eq("ref", ref)
    .single();

  const isValid = license?.status === "issued" && new Date(license.expiry_date) > new Date();
  const isExpired = license?.status === "issued" && new Date(license.expiry_date) <= new Date();

  const badgeStyle = isValid
    ? { background: "#D1FAE5", color: "#065F46" }
    : isExpired
    ? { background: "#FEE2E2", color: "#991B1B" }
    : { background: "#F3F4F6", color: "#374151" };

  const badgeText = isValid ? "✓ VALID" : isExpired ? "✗ EXPIRED" : license?.status === "revoked" ? "✗ REVOKED" : "NOT FOUND";

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <nav style={{ background: "#006B3C", padding: "0 32px", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Link href="/" style={{ color: "#fff", fontWeight: 700, fontSize: 15, textDecoration: "none" }}>
          🇦🇬 Antigua &amp; Barbuda — TDL Portal
        </Link>
        <span style={{ color: "#ffffff80", fontSize: 12 }}>Licence Verification</span>
      </nav>

      <div style={{ maxWidth: 560, margin: "48px auto", padding: "0 24px" }}>

        {/* Status banner */}
        <div style={{ ...badgeStyle, borderRadius: 12, padding: "20px 28px", marginBottom: 24, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", opacity: 0.7, marginBottom: 4 }}>Licence Status</p>
            <p style={{ fontSize: 28, fontWeight: 800 }}>{badgeText}</p>
          </div>
          <span style={{ fontSize: 48 }}>{isValid ? "✅" : "❌"}</span>
        </div>

        {license && !error ? (
          <div className="card">
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Licence Details</h2>

            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              {([
                ["Reference", license.ref],
                ["Holder", license.full_name],
                ["Nationality", license.nationality],
                [license.id_type === "passport" ? "Passport No." : "Licence No.", license.id_number],
                ["Valid From", fmt(license.start_date)],
                ["Valid Until", fmt(license.expiry_date)],
                ["Issued", fmt(license.paid_at)],
              ] as [string, string][]).map(([k, v]) => (
                <tr key={k} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "10px 0", fontSize: 12, color: "var(--muted)", fontWeight: 600, textTransform: "uppercase", width: "45%" }}>{k}</td>
                  <td style={{ padding: "10px 0", fontSize: 15, fontWeight: 500 }}>{v}</td>
                </tr>
              ))}
            </table>

            <div style={{ marginTop: 24, padding: "14px 16px", background: "#FEF3C7", border: "1px solid #FCD34D", borderRadius: 8, fontSize: 12, color: "#92400E", lineHeight: 1.5 }}>
              <strong>Pilot Programme:</strong> This verification is provided by a pilot system and is not yet an official government service.
            </div>
          </div>
        ) : (
          <div className="card" style={{ textAlign: "center" }}>
            <p style={{ fontSize: 48, marginBottom: 16 }}>🔍</p>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Licence Not Found</h2>
            <p style={{ fontSize: 14, color: "var(--muted)", marginBottom: 24 }}>
              No licence was found for reference <strong>{ref}</strong>. Please check the QR code or reference number.
            </p>
            <Link href="/" className="btn-secondary" style={{ fontSize: 14, padding: "10px 20px" }}>
              Return to Portal
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}
