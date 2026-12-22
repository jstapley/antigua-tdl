"use client";
import { useState } from "react";
import Link from "next/link";

const NATIONALITIES = [
  "Antiguan & Barbudan","American","British","Canadian","Jamaican","Trinidadian","Barbadian",
  "Guyanese","Belizean","Saint Lucian","Grenadian","Dominican","Vincentian","Other Caribbean",
  "Australian","German","French","Dutch","Swedish","Other European","Other",
];

type Step = 1 | 2 | 3;

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  rentalCompany: string;
  nationality: string;
  idType: "passport" | "license";
  idNumber: string;
  idExpiry: string;
  startDate: string;
  vehicleCategory: string;
  consent: boolean;
}

const today = new Date().toISOString().split("T")[0];
const maxStart = new Date(Date.now() + 90 * 86400000).toISOString().split("T")[0];

export default function ApplyPage() {
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState<FormData>({
    fullName: "",
    email: "",
    phone: "",
    rentalCompany: "",
    nationality: "",
    idType: "passport",
    idNumber: "",
    idExpiry: "",
    startDate: today,
    vehicleCategory: "",
    consent: false,
  });

  const set = (k: keyof FormData, v: string | boolean) =>
    setForm((f) => ({ ...f, [k]: v }));

  const expiryPreview = form.startDate
    ? new Date(new Date(form.startDate).getTime() + 90 * 86400000)
        .toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : "—";

  const handleCheckout = async () => {
    setError("");
    if (!form.consent) { setError("Please tick the consent checkbox."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create checkout session.");
      window.location.href = data.url;
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setLoading(false);
    }
  };

  const labelStyle: React.CSSProperties = { display: "block", fontSize: 12, fontWeight: 700, letterSpacing: "0.8px", color: "var(--muted)", marginBottom: 8, textTransform: "uppercase" };
  const inputStyle: React.CSSProperties = { width: "100%", padding: "12px 16px", border: "1.5px solid var(--border)", borderRadius: 8, fontSize: 15, color: "var(--text)", background: "#fff", outline: "none" };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>

      {/* Nav */}
      <nav style={{ background: "#006B3C", padding: "0 32px", height: 56, display: "flex", alignItems: "center", gap: 16 }}>
        <Link href="/" style={{ color: "#fff", fontWeight: 700, fontSize: 15, textDecoration: "none" }}>
          ← TDL Portal
        </Link>
      </nav>

      <div style={{ maxWidth: 640, margin: "48px auto", padding: "0 24px" }}>

        {/* Progress */}
        <div style={{ display: "flex", gap: 8, marginBottom: 40 }}>
          {([1, 2, 3] as Step[]).map((n) => (
            <div key={n} style={{ flex: 1 }}>
              <div style={{ height: 4, borderRadius: 2, background: n <= step ? "#006B3C" : "#E5E7EB", transition: "background 0.3s" }} />
              <p style={{ fontSize: 11, marginTop: 6, color: n <= step ? "#006B3C" : "var(--muted)", fontWeight: n === step ? 700 : 400 }}>
                {n === 1 ? "Personal Details" : n === 2 ? "Licence Info" : "Review & Pay"}
              </p>
            </div>
          ))}
        </div>

        {/* ── STEP 1: Personal Details ── */}
        {step === 1 && (
          <div className="card">
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Personal Details</h2>
            <p style={{ fontSize: 14, color: "var(--muted)", marginBottom: 28 }}>Enter your name and contact information as it appears on your travel document.</p>

            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div>
                <label style={labelStyle}>Full Name *</label>
                <input style={inputStyle} type="text" value={form.fullName} onChange={(e) => set("fullName", e.target.value)} placeholder="As on passport or licence" required />
              </div>
              <div>
                <label style={labelStyle}>Email Address *</label>
                <input style={inputStyle} type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="Your licence will be emailed here" required />
              </div>
              <div>
                <label style={labelStyle}>Phone Number</label>
                <input style={inputStyle} type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+1 (268) 000-0000" />
              </div>
              <div>
                <label style={labelStyle}>Rental Company (if applicable)</label>
                <input style={inputStyle} type="text" value={form.rentalCompany} onChange={(e) => set("rentalCompany", e.target.value)} placeholder="e.g. Avis, Budget, Dollar" />
              </div>
              <div>
                <label style={labelStyle}>Nationality *</label>
                <select style={{ ...inputStyle, cursor: "pointer", appearance: "none" }} value={form.nationality} onChange={(e) => set("nationality", e.target.value)} required>
                  <option value="">Select nationality...</option>
                  {NATIONALITIES.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            </div>

            <div style={{ marginTop: 32, display: "flex", justifyContent: "flex-end" }}>
              <button
                className="btn-primary"
                onClick={() => {
                  if (!form.fullName || !form.email || !form.nationality) { setError("Please complete all required fields."); return; }
                  setError(""); setStep(2);
                }}
              >
                Continue →
              </button>
            </div>
            {error && <p style={{ color: "#CE1126", fontSize: 13, marginTop: 12 }}>{error}</p>}
          </div>
        )}

        {/* ── STEP 2: Licence Info ── */}
        {step === 2 && (
          <div className="card">
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Identification & Dates</h2>
            <p style={{ fontSize: 14, color: "var(--muted)", marginBottom: 28 }}>Provide your passport or home country licence details and your intended start date.</p>

            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

              <div>
                <label style={labelStyle}>Vehicle Category *</label>
                <select style={{ ...inputStyle, cursor: "pointer", appearance: "none" }} value={form.vehicleCategory} onChange={(e) => set("vehicleCategory", e.target.value)} required>
                  <option value="">Select vehicle category...</option>
                  {["Private Car", "Motorcycle", "Light Commercial Vehicle", "Other"].map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>ID Type *</label>
                <div style={{ display: "flex", gap: 12 }}>
                  {(["passport", "license"] as const).map((t) => (
                    <label key={t} style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", border: `1.5px solid ${form.idType === t ? "#006B3C" : "var(--border)"}`, borderRadius: 8, cursor: "pointer", background: form.idType === t ? "#F0FDF4" : "#fff" }}>
                      <input type="radio" name="idType" value={t} checked={form.idType === t} onChange={() => set("idType", t)} />
                      <span style={{ fontSize: 14, fontWeight: 500 }}>{t === "passport" ? "Passport" : "Home Licence"}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label style={labelStyle}>{form.idType === "passport" ? "Passport Number" : "Licence Number"} *</label>
                <input style={inputStyle} type="text" value={form.idNumber} onChange={(e) => set("idNumber", e.target.value.toUpperCase())} placeholder={form.idType === "passport" ? "e.g. AB1234567" : "e.g. DL-1234567"} required />
              </div>

              <div>
                <label style={labelStyle}>{form.idType === "passport" ? "Passport" : "Licence"} Expiry Date *</label>
                <input style={inputStyle} type="date" value={form.idExpiry} onChange={(e) => set("idExpiry", e.target.value)} min={today} required />
              </div>

              <div>
                <label style={labelStyle}>Licence Start Date *</label>
                <input style={inputStyle} type="date" value={form.startDate} onChange={(e) => set("startDate", e.target.value)} min={today} max={maxStart} required />
                {form.startDate && (
                  <p style={{ fontSize: 12, color: "#006B3C", marginTop: 6 }}>
                    Valid until: <strong>{expiryPreview}</strong> (90 days)
                  </p>
                )}
              </div>
            </div>

            <div style={{ marginTop: 32, display: "flex", justifyContent: "space-between" }}>
              <button className="btn-secondary" onClick={() => { setError(""); setStep(1); }}>← Back</button>
              <button
                className="btn-primary"
                onClick={() => {
                  if (!form.vehicleCategory || !form.idNumber || !form.idExpiry || !form.startDate) { setError("Please complete all required fields."); return; }
                  setError(""); setStep(3);
                }}
              >
                Continue →
              </button>
            </div>
            {error && <p style={{ color: "#CE1126", fontSize: 13, marginTop: 12 }}>{error}</p>}
          </div>
        )}

        {/* ── STEP 3: Review & Pay ── */}
        {step === 3 && (
          <div>
            <div className="card" style={{ marginBottom: 16 }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 24 }}>Review Your Application</h2>

              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <tbody>
                {[
                  ["Full Name", form.fullName],
                  ["Email", form.email],
                  ["Phone", form.phone || "—"],
                  ["Rental Company", form.rentalCompany || "—"],
                  ["Nationality", form.nationality],
                  ["Vehicle Category", form.vehicleCategory],
                  [form.idType === "passport" ? "Passport No." : "Licence No.", form.idNumber],
                  ["ID Expiry", form.idExpiry],
                  ["Licence Start", form.startDate],
                  ["Licence Expiry", new Date(new Date(form.startDate).getTime() + 90 * 86400000).toISOString().split("T")[0]],
                ].map(([k, v]) => (
                  <tr key={k} style={{ borderBottom: "1px solid var(--border)" }}>
                    <td style={{ padding: "10px 0", fontSize: 12, color: "var(--muted)", fontWeight: 600, textTransform: "uppercase", width: "40%" }}>{k}</td>
                    <td style={{ padding: "10px 0", fontSize: 15, fontWeight: 500 }}>{v}</td>
                  </tr>
                ))}
                </tbody>
              </table>
            </div>

            {/* Payment summary */}
            <div className="card" style={{ marginBottom: 16, background: "#F0FDF4", border: "1px solid #D1FAE5" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 15 }}>Temporary Driver's Licence (90 days)</span>
                <span style={{ fontSize: 24, fontWeight: 800, color: "#006B3C" }}>US$30.00</span>
              </div>
            </div>

            {/* Consent */}
            <div className="card" style={{ marginBottom: 16 }}>
              <label style={{ display: "flex", alignItems: "flex-start", gap: 12, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={form.consent}
                  onChange={(e) => set("consent", e.target.checked)}
                  style={{ marginTop: 3, flexShrink: 0, accentColor: "#006B3C" }}
                />
                <span style={{ fontSize: 13, lineHeight: "160%", color: "var(--muted)" }}>
                  I confirm that the information provided is accurate and I consent to the TDL Portal collecting and processing my personal data to issue this licence.
                  I understand this is a pilot programme and not an official government instrument.
                </span>
              </label>
            </div>

            {error && <p style={{ color: "#CE1126", fontSize: 13, marginBottom: 12 }}>{error}</p>}

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button className="btn-secondary" onClick={() => { setError(""); setStep(2); }} disabled={loading}>← Back</button>
              <button className="btn-primary" onClick={handleCheckout} disabled={loading}>
                {loading ? "Redirecting..." : "Pay US$30 →"}
              </button>
            </div>

            <p style={{ fontSize: 11, color: "var(--muted)", marginTop: 16, textAlign: "center" }}>
              🔒 Payments processed securely by Stripe
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
