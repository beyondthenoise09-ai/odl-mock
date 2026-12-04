"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { RippleButton } from "@/components/Ripple";

function ResetPasswordInner() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") || "";
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(json.error?.message || "Reset failed");
        return;
      }
      router.push("/login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-6 bg-surface rounded-card border border-border shadow-soft p-6 space-y-4">
      <h1 className="text-2xl font-extrabold text-navy">Reset Password</h1>
      {error && <div className="p-3 rounded-input bg-red-50 text-danger text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="password"
          required
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="New password (min 8 chars)"
          className="w-full h-11 px-3.5 rounded-input border border-border bg-background text-sm"
        />
        <RippleButton
          type="submit"
          disabled={loading || !token}
          className="w-full h-11 rounded-full bg-primary text-white text-sm font-semibold disabled:opacity-50"
        >
          {loading ? "Updating..." : "Update Password"}
        </RippleButton>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="p-6 text-center text-ink-muted">Loading...</div>}>
      <ResetPasswordInner />
    </Suspense>
  );
}
