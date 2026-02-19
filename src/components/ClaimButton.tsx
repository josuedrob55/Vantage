"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export function ClaimButton({
  projectId,
  slotsUsed,
  slots,
}: {
  projectId: string;
  slotsUsed: number;
  slots: number;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const full = slotsUsed >= slots;

  async function handleClaim() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/claim`, {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Failed to claim");
        setLoading(false);
        return;
      }
      router.push(`/projects/${projectId}/workspace?claim=${data.id}`);
      router.refresh();
    } catch {
      setError("Something went wrong");
      setLoading(false);
    }
  }

  if (full) {
    return (
      <button
        disabled
        className="w-full py-2 rounded-lg bg-zinc-800 text-zinc-500 cursor-not-allowed font-medium"
      >
        Full
      </button>
    );
  }

  return (
    <div>
      {error && (
        <p className="text-red-400 text-sm mb-2">{error}</p>
      )}
      <button
        onClick={handleClaim}
        disabled={loading}
        className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold py-2 rounded-lg transition-colors"
      >
        {loading ? "Claiming..." : "Claim project"}
      </button>
    </div>
  );
}
