import Link from "next/link";

export default function SuccessPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  return (
    <SuccessContent searchParamsPromise={searchParams} />
  );
}

async function SuccessContent({ searchParamsPromise }: { searchParamsPromise: Promise<{ ref?: string }> }) {
  const { ref } = await searchParamsPromise;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", flexDirection: "column" }}>
      <nav style={{ background: "#006B3C", padding: "0 32px", height: 56, display: "flex", alignItems: "center" }}>
        <Link href="/" style={{ color: "#fff", fontWeight: 700, fontSize: 15, textDecoration: "none" }}>
          🇦🇬 Antigua &amp; Barbuda — TDL Portal
        </Link>
      </nav>

      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 32 }}>
        <div className="card" style={{ maxWidth: 520, width: "100%", textAlign: "center" }}>
          <div style={{ width: 72, height: 72, background: "#D1FAE5", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px", fontSize: 32 }}>
            ✅
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 12 }}>Payment Successful!</h1>
          <p style={{ fontSize: 15, color: "var(--muted)", lineHeight: 1.6, marginBottom: 24 }}>
            Your Temporary Driver's Licence is being generated and will be emailed to you within a few minutes.
          </p>
          {ref && (
            <div style={{ background: "#F0FDF4", border: "1px solid #D1FAE5", borderRadius: 8, padding: "16px 24px", marginBottom: 24 }}>
              <p style={{ fontSize: 12, color: "var(--muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: 4 }}>Reference Number</p>
              <p style={{ fontSize: 20, fontWeight: 800, color: "#006B3C" }}>{ref}</p>
            </div>
          )}
          <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 28 }}>
            Check your spam folder if you don&apos;t see the email within 5 minutes. Keep your reference number safe.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            {ref && (
              <Link href={`/verify/${ref}`} className="btn-secondary" style={{ fontSize: 14, padding: "10px 20px" }}>
                View Licence Status
              </Link>
            )}
            <Link href="/" className="btn-primary" style={{ fontSize: 14, padding: "10px 20px" }}>
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
