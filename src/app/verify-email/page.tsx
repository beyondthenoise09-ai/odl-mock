"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function VerifyEmailInner() {
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [status, setStatus] = useState<"loading" | "ok" | "err">("loading");
  const [message, setMessage] = useState("Verifying your email...");

  useEffect(() => {
    if (!token) {
      setStatus("err");
      setMessage("Missing verification token.");
      return;
    }
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) {
          setStatus("ok");
          setMessage("Your email has been verified!");
        } else {
          setStatus("err");
          setMessage(json.error?.message || "Verification failed.");
        }
      })
      .catch(() => {
        setStatus("err");
        setMessage("Verification failed.");
      });
  }, [token]);

  return (
    <div className="max-w-md mx-auto mt-8 bg-surface rounded-card border border-border shadow-soft p-6 text-center space-y-4">
      <h1 className="text-xl font-bold text-navy">Email Verification</h1>
      <p className={status === "err" ? "text-danger" : status === "ok" ? "text-success font-semibold" : "text-ink-muted"}>
        {message}
      </p>
      <Link href="/dashboard" className="inline-flex px-6 py-2.5 rounded-full bg-primary text-white text-sm font-semibold">
        Go to Dashboard
      </Link>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="p-6 text-center text-ink-muted">Loading...</div>}>
      <VerifyEmailInner />
    </Suspense>
  );
}
