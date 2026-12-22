import { supabaseAdmin } from "@/lib/supabase";
import Link from "next/link";
import RevokeButton from "./RevokeButton";

export const instant = false;

function fmt(d: string) {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default async function AdminPage() {
  const { data: licenses, error } = await supabaseAdmin
    .from("licenses")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  const issuedCount = licenses?.filter((l) => l.status === "issued").length ?? 0;
  const stats = {
    issued: issuedCount,
    pending: licenses?.filter((l) => l.status === "pending").length ?? 0,
    revoked: licenses?.filter((l) => l.status === "revoked").length ?? 0,
    grossRevenue: issuedCount * 30,
    processingFees: issuedCount * 5,
    netRevenue: issuedCount * 25,
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <nav style={{ background: "#006B3C", padding: "0 32px", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Link href="/" style={{ color: "#fff", fontWeight: 700, fontSize: 15, textDecoration: "none" }}>
          🇦🇬 TDL Admin
        </Link>
        <span style={{ color: "#ffffff80", fontSize: 12 }}>Pilot Programme Dashboard</span>
      </nav>

      <div style={{ maxWidth: 1100, margin: "40px auto", padding: "0 24px" }}>

        {/* Volume stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 16 }}>
          {[
            { label: "Issued", value: stats.issued, color: "#065F46", bg: "#D1FAE5" },
            { label: "Pending", value: stats.pending, color: "#92400E", bg: "#FEF3C7" },
            { label: "Revoked", value: stats.revoked, color: "#374151", bg: "#F3F4F6" },
          ].map((s) => (
            <div key={s.label} style={{ background: s.bg, borderRadius: 12, padding: "20px 24px" }}>
              <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: s.color, opacity: 0.7, marginBottom: 6 }}>{s.label}</p>
              <p style={{ fontSize: 32, fontWeight: 800, color: s.color }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Revenue breakdown */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 32 }}>
          <div style={{ background: "#F0FDF4", border: "1px solid #D1FAE5", borderRadius: 12, padding: "20px 24px" }}>
            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: "#006B3C", opacity: 0.7, marginBottom: 6 }}>Gross Revenue</p>
            <p style={{ fontSize: 32, fontWeight: 800, color: "#006B3C" }}>US${stats.grossRevenue}</p>
            <p style={{ fontSize: 11, color: "#006B3C", opacity: 0.6, marginTop: 4 }}>{stats.issued} × US$30</p>
          </div>
          <div style={{ background: "#FEF3C7", border: "1px solid #FCD34D", borderRadius: 12, padding: "20px 24px" }}>
            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: "#92400E", opacity: 0.7, marginBottom: 6 }}>Processing Fee</p>
            <p style={{ fontSize: 32, fontWeight: 800, color: "#92400E" }}>US${stats.processingFees}</p>
            <p style={{ fontSize: 11, color: "#92400E", opacity: 0.6, marginTop: 4 }}>{stats.issued} × US$5</p>
          </div>
          <div style={{ background: "#EFF6FF", border: "1px solid #BFDBFE", borderRadius: 12, padding: "20px 24px" }}>
            <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: "#1E40AF", opacity: 0.7, marginBottom: 6 }}>Net to Government</p>
            <p style={{ fontSize: 32, fontWeight: 800, color: "#1E40AF" }}>US${stats.netRevenue}</p>
            <p style={{ fontSize: 11, color: "#1E40AF", opacity: 0.6, marginTop: 4 }}>{stats.issued} × US$25</p>
          </div>
        </div>

        {/* Table */}
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontSize: 17, fontWeight: 700 }}>All Licences</h2>
            <span style={{ fontSize: 13, color: "var(--muted)" }}>{licenses?.length ?? 0} records</span>
          </div>

          {error ? (
            <p style={{ padding: 24, color: "#CE1126" }}>Error loading licences. Check Supabase credentials.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "var(--bg)" }}>
                    {["Reference", "Name", "Email", "Start", "Expiry", "Status", "Paid", "Actions"].map((h) => (
                      <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", color: "var(--muted)", borderBottom: "1px solid var(--border)" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(licenses ?? []).map((l) => {
                    const isExpired = l.status === "issued" && new Date(l.expiry_date) <= new Date();
                    const displayStatus = isExpired ? "expired" : l.status;
                    return (
                      <tr key={l.id} style={{ borderBottom: "1px solid var(--border)" }}>
                        <td style={{ padding: "12px 16px", fontWeight: 700, fontFamily: "monospace", fontSize: 12 }}>{l.ref}</td>
                        <td style={{ padding: "12px 16px" }}>{l.full_name}</td>
                        <td style={{ padding: "12px 16px", color: "var(--muted)" }}>{l.email}</td>
                        <td style={{ padding: "12px 16px" }}>{fmt(l.start_date)}</td>
                        <td style={{ padding: "12px 16px" }}>{fmt(l.expiry_date)}</td>
                        <td style={{ padding: "12px 16px" }}>
                          <span className={`badge-${displayStatus === "issued" ? "valid" : displayStatus === "expired" ? "expired" : "revoked"}`}>
                            {displayStatus}
                          </span>
                        </td>
                        <td style={{ padding: "12px 16px", color: "var(--muted)" }}>
                          {l.paid_at ? fmt(l.paid_at) : "—"}
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <div style={{ display: "flex", gap: 8 }}>
                            <Link
                              href={`/verify/${l.ref}`}
                              target="_blank"
                              style={{ fontSize: 11, padding: "4px 10px", borderRadius: 4, background: "#F0FDF4", color: "#006B3C", textDecoration: "none", fontWeight: 600 }}
                            >
                              Verify
                            </Link>
                            {l.status === "issued" && (
                              <RevokeButton licenceRef={l.ref} />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

