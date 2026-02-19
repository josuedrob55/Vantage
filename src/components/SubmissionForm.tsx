"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function SubmissionForm({ claimId }: { claimId: string }) {
  const [processLog, setProcessLog] = useState("");
  const [deliverableUrls, setDeliverableUrls] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const urls = deliverableUrls
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch(`/api/claims/${claimId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          processLog,
          deliverableUrls: urls.length > 0 ? urls : null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Failed to submit");
        setLoading(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Something went wrong");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-zinc-900 border border-zinc-800 rounded-lg p-6">
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-1">
          Process log <span className="text-zinc-500">(required)</span>
        </label>
        <p className="text-xs text-zinc-500 mb-2">
          Document the steps you took, tools used, decisions made, and how you resolved problems.
        </p>
        <textarea
          value={processLog}
          onChange={(e) => setProcessLog(e.target.value)}
          required
          rows={8}
          className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
          placeholder="1. I started by...
2. I used X tool to...
3. When I hit issue Y, I..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-1">
          Deliverable links (optional)
        </label>
        <p className="text-xs text-zinc-500 mb-2">
          One URL per line — e.g. Google Drive, GitHub, Dropbox links.
        </p>
        <textarea
          value={deliverableUrls}
          onChange={(e) => setDeliverableUrls(e.target.value)}
          rows={3}
          className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
          placeholder="https://..."
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition-colors"
      >
        {loading ? "Submitting..." : "Submit for review"}
      </button>
    </form>
  );
}
