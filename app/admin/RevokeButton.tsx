"use client";

export default function RevokeButton({ licenceRef }: { licenceRef: string }) {
  const handleRevoke = async () => {
    if (!confirm(`Revoke licence ${licenceRef}? This cannot be undone.`)) return;
    await fetch(`/api/admin/revoke/${licenceRef}`, { method: "POST" });
    window.location.reload();
  };

  return (
    <button
      onClick={handleRevoke}
      style={{ fontSize: 11, padding: "4px 10px", borderRadius: 4, background: "#FEE2E2", color: "#991B1B", border: "none", cursor: "pointer", fontWeight: 600 }}
    >
      Revoke
    </button>
  );
}
