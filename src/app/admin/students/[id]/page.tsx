"use client";

import React, { useCallback, useEffect, useState } from "react";

interface StudentDetail {
  student: { id: string; name: string; email: string; status: string };
  entitlements: Array<{ id: string; status: string; startsAt: string; expiresAt: string | null; reason: string }>;
  attempts: Array<{ id: string; result: { obtainedMarks: number; totalMarks: number; percentage: number }; submittedAt: string }>;
}

export default function AdminStudentDetailPage({ params }: { params: { id: string } }) {
  const [data, setData] = useState<StudentDetail | null>(null);
  const [reason, setReason] = useState("");
  const [days, setDays] = useState("365");

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/students/${params.id}`, { cache: "no-store" });
    const j = await res.json();
    if (j.ok) setData(j.data);
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleStatus = async () => {
    if (!data) return;
    const next = data.student.status === "disabled" ? "active" : "disabled";
    await fetch(`/api/admin/students/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    load();
  };

  const handleEntitlement = async (action: "grant" | "revoke") => {
    if (!reason.trim()) {
      alert("Reason is required.");
      return;
    }
    const expiresAt =
      action === "grant" && Number(days) > 0
        ? new Date(Date.now() + Number(days) * 86400 * 1000).toISOString()
        : null;

    await fetch(`/api/admin/students/${params.id}/entitlements`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, reason, expiresAt }),
    });
    setReason("");
    load();
  };

  if (!data) return <div className="h-48 rounded-card bg-slate-200 animate-pulse" />;

  return (
    <div className="space-y-6">
      <div className="bg-surface rounded-card border border-border p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-navy">{data.student.name}</h1>
          <div className="text-xs text-ink-muted">{data.student.email} • Status: {data.student.status}</div>
        </div>
        <button
          type="button"
          onClick={toggleStatus}
          className="px-4 py-2 rounded-full border border-border text-xs font-semibold"
        >
          {data.student.status === "disabled" ? "Enable Account" : "Disable Account"}
        </button>
      </div>

      <div className="bg-surface rounded-card border border-border p-5 space-y-3">
        <h2 className="font-bold text-navy text-sm">Manage Premium Access</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason (required, e.g. Scholarship / UPI)"
            className="sm:col-span-2 h-10 px-3 rounded-input border border-border text-sm"
          />
          <input
            type="number"
            value={days}
            onChange={(e) => setDays(e.target.value)}
            placeholder="Days (0 = lifetime)"
            className="h-10 px-3 rounded-input border border-border text-sm"
          />
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => handleEntitlement("grant")} className="px-5 h-10 rounded-full bg-primary text-white text-xs font-semibold">
            Grant Premium
          </button>
          <button type="button" onClick={() => handleEntitlement("revoke")} className="px-5 h-10 rounded-full bg-danger text-white text-xs font-semibold">
            Revoke Premium
          </button>
        </div>

        <div className="pt-3 border-t border-border space-y-2 text-xs">
          {data.entitlements.map((e) => (
            <div key={e.id} className="flex justify-between py-1">
              <span><strong>{e.status.toUpperCase()}</strong> — {e.reason}</span>
              <span className="text-ink-muted">{e.expiresAt ? `Expires ${new Date(e.expiresAt).toLocaleDateString()}` : "No expiry"}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
