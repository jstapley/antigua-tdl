import Link from "next/link";

const steps = [
  { n: "1", title: "Complete the form", desc: "Enter your name, passport or home licence details, and intended start date." },
  { n: "2", title: "Pay online", desc: "Secure payment of US$30 via Stripe. All major credit and debit cards accepted." },
  { n: "3", title: "Receive your licence", desc: "Your PDF licence is emailed instantly. Show it on your phone or print it." },
];

const faqs = [
  { q: "Who needs a Temporary Driver's Licence?", a: "Any visitor to Antigua & Barbuda who wishes to drive must hold a valid Antiguan driving licence or a Temporary Driver's Licence (TDL). Tourists renting vehicles typically require a TDL." },
  { q: "How long is the licence valid?", a: "Your TDL is valid for 90 days from the start date you select at the time of application." },
  { q: "What ID do I need?", a: "You will need either a valid passport number or your home country driver's licence number." },
  { q: "How quickly will I receive it?", a: "Your PDF licence is generated and emailed immediately after payment is confirmed." },
  { q: "Is this a government-issued document?", a: "This is a pilot programme. The licence is for demonstration purposes and is not yet an official government instrument." },
];

export default function HomePage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>

      {/* ─── NAV ───────────────────────────────────────────────── */}
      <nav style={{ background: "#006B3C", padding: "0 32px", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ color: "#fff", fontWeight: 700, fontSize: 15, letterSpacing: "0.5px" }}>
          🇦🇬 Antigua &amp; Barbuda — TDL Portal
        </span>
        <Link href="/apply" className="btn-primary" style={{ padding: "8px 20px", fontSize: 13 }}>
          Apply Now
        </Link>
      </nav>

      {/* ─── HERO ──────────────────────────────────────────────── */}
      <section style={{ background: "linear-gradient(135deg, #006B3C 0%, #004d2b 100%)", padding: "80px 32px", textAlign: "center", color: "#fff" }}>
        <p style={{ fontSize: 12, letterSpacing: "3px", textTransform: "uppercase", opacity: 0.7, marginBottom: 16 }}>
          Pilot Programme
        </p>
        <h1 style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.15, maxWidth: 640, margin: "0 auto 20px" }}>
          Temporary Driver's Licence
        </h1>
        <p style={{ fontSize: 18, opacity: 0.85, maxWidth: 520, margin: "0 auto 36px", lineHeight: 1.6 }}>
          Apply online in minutes. Valid for 90 days. PDF delivered instantly to your inbox.
        </p>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/apply" style={{ background: "#fff", color: "#006B3C", padding: "14px 36px", borderRadius: 8, fontWeight: 700, fontSize: 16, textDecoration: "none" }}>
            Apply Now — US$30
          </Link>
          <a href="#how-it-works" style={{ background: "transparent", color: "#fff", padding: "14px 36px", borderRadius: 8, fontWeight: 600, fontSize: 16, border: "2px solid rgba(255,255,255,0.4)", textDecoration: "none" }}>
            How It Works
          </a>
        </div>

        {/* trust badges */}
        <div style={{ display: "flex", gap: 32, justifyContent: "center", marginTop: 48, flexWrap: "wrap" }}>
          {["🔒 Secure Payment", "⚡ Instant PDF", "✅ 90-Day Validity", "📱 Mobile-Friendly"].map((b) => (
            <span key={b} style={{ fontSize: 13, opacity: 0.75 }}>{b}</span>
          ))}
        </div>
      </section>

      {/* ─── HOW IT WORKS ─────────────────────────────────────── */}
      <section id="how-it-works" style={{ padding: "80px 32px", maxWidth: 900, margin: "0 auto", width: "100%" }}>
        <p style={{ fontSize: 11, letterSpacing: "3px", textTransform: "uppercase", color: "#006B3C", fontWeight: 700, marginBottom: 12, textAlign: "center" }}>Process</p>
        <h2 style={{ fontSize: 32, fontWeight: 700, textAlign: "center", marginBottom: 48 }}>How It Works</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 24 }}>
          {steps.map((s) => (
            <div key={s.n} className="card" style={{ textAlign: "center" }}>
              <div style={{ width: 48, height: 48, background: "#006B3C", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", color: "#fff", fontWeight: 700, fontSize: 20 }}>{s.n}</div>
              <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 10 }}>{s.title}</h3>
              <p style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.6 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── PRICING ───────────────────────────────────────────── */}
      <section style={{ background: "#F0FDF4", padding: "60px 32px", textAlign: "center" }}>
        <p style={{ fontSize: 11, letterSpacing: "3px", textTransform: "uppercase", color: "#006B3C", fontWeight: 700, marginBottom: 12 }}>Pricing</p>
        <h2 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>Simple, Transparent Fee</h2>
        <div style={{ display: "inline-block", background: "#fff", border: "1px solid #D1FAE5", borderRadius: 16, padding: "32px 64px", marginTop: 24 }}>
          <p style={{ fontSize: 56, fontWeight: 800, color: "#006B3C", lineHeight: 1 }}>US$30</p>
          <p style={{ fontSize: 15, color: "var(--muted)", marginTop: 8 }}>One-time fee · 90-day validity</p>
        </div>
      </section>

      {/* ─── FAQ ───────────────────────────────────────────────── */}
      <section style={{ padding: "80px 32px", maxWidth: 740, margin: "0 auto", width: "100%" }}>
        <p style={{ fontSize: 11, letterSpacing: "3px", textTransform: "uppercase", color: "#006B3C", fontWeight: 700, marginBottom: 12, textAlign: "center" }}>FAQ</p>
        <h2 style={{ fontSize: 32, fontWeight: 700, textAlign: "center", marginBottom: 48 }}>Common Questions</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {faqs.map((f) => (
            <div key={f.q} className="card" style={{ padding: "24px" }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>{f.q}</h3>
              <p style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.6 }}>{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── CTA ───────────────────────────────────────────────── */}
      <section style={{ background: "#006B3C", padding: "64px 32px", textAlign: "center", color: "#fff", marginTop: "auto" }}>
        <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 12 }}>Ready to drive in Antigua?</h2>
        <p style={{ fontSize: 16, opacity: 0.8, marginBottom: 32 }}>Complete your application in under 3 minutes.</p>
        <Link href="/apply" style={{ background: "#fff", color: "#006B3C", padding: "14px 40px", borderRadius: 8, fontWeight: 700, fontSize: 16, textDecoration: "none" }}>
          Get My Licence — US$30
        </Link>
      </section>

      {/* ─── FOOTER ────────────────────────────────────────────── */}
      <footer style={{ background: "#1A1A1A", color: "#6B7280", padding: "24px 32px", fontSize: 12, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <span>© {new Date().getFullYear()} Antigua &amp; Barbuda TDL Portal — Pilot Programme</span>
        <span>Not a government instrument. For demonstration purposes only.</span>
      </footer>

    </div>
  );
}
