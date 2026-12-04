"use client";

import React, { useState } from "react";
import Link from "next/link";
import { RippleButton } from "@/components/Ripple";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      setDone(true);
      setMessage(json.data?.message || "If an account exists, a reset link has been sent.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-6 bg-surface rounded-card border border-border shadow-soft p-6 space-y-4">
      <h1 className="text-2xl font-extrabold text-navy">Forgot Password</h1>
      {done ? (
        <div className="p-4 rounded-input bg-primary-soft text-navy text-sm space-y-3">
          <p>{message}</p>
          <Link href="/login" className="inline-block font-semibold text-primary">
            Back to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your registered email"
            className="w-full h-11 px-3.5 rounded-input border border-border bg-background text-sm"
          />
          <RippleButton
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-full bg-primary text-white text-sm font-semibold"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </RippleButton>
        </form>
      )}
    </div>
  );
}
