"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useLanguage } from "@/components/LanguageProvider";
import { RippleButton } from "@/components/Ripple";

export default function RegisterPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const { t } = useLanguage();
  const [step, setStep] = useState<"email" | "details">("email");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleContinueEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !email.includes("@")) {
      setError(t("Please enter a valid email address", "ଦୟାକରି ସଠିକ୍ ଇମେଲ୍ ଦିଅନ୍ତୁ"));
      return;
    }
    setStep("details");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(json.error?.message || "Registration failed");
        return;
      }
      await refresh();
      router.push("/dashboard");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-6 bg-surface rounded-card border border-border shadow-soft overflow-hidden">
      <div className="bg-navy text-white px-6 py-5">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-[11px] font-semibold text-blue-200 mb-2">
          <CheckCircle2 className="w-3.5 h-3.5" /> ODL MOCK • Free Student Account
        </span>
        <h1 className="text-2xl font-extrabold">{t("Create Account", "ନୂଆ ଆକାଉଣ୍ଟ ଖୋଲନ୍ତୁ")}</h1>
        <p className="text-xs text-blue-100 mt-1">
          {t("Welcome email & verification link will be sent to your Gmail", "ଆପଣଙ୍କ ଇମେଲକୁ ସ୍ୱାଗତ ଏବଂ ଯାଞ୍ଚ ଲିଙ୍କ୍ ପଠାଯିବ")}
        </p>
      </div>

      <div className="p-6 space-y-5">
        {error && (
          <div className="p-3 rounded-input bg-red-50 border border-danger/30 text-danger text-sm">
            {error}
          </div>
        )}

        {step === "email" ? (
          <form onSubmit={handleContinueEmail} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-navy mb-1.5">
                {t("Email Address", "ଇମେଲ୍ ଠିକଣା")}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 pl-10 pr-3.5 rounded-input border border-border bg-background text-sm"
                  placeholder="student@gmail.com"
                />
              </div>
            </div>

            <RippleButton
              type="submit"
              className="w-full h-12 rounded-full bg-primary text-white font-semibold text-sm flex items-center justify-center gap-2"
            >
              <span>{t("Continue with Email", "ଇମେଲ୍ ସହିତ ଆଗକୁ ବଢ଼ନ୍ତୁ")}</span>
              <ArrowRight className="w-4 h-4" />
            </RippleButton>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-input bg-primary-soft text-xs">
              <span className="font-semibold text-navy truncate">{email}</span>
              <button
                type="button"
                onClick={() => setStep("email")}
                className="text-primary font-bold ml-2 shrink-0"
              >
                {t("Change", "ବଦଳାନ୍ତୁ")}
              </button>
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy mb-1.5">
                {t("Full Name", "ପୂର୍ଣ୍ଣ ନାମ")}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  minLength={2}
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-12 pl-10 pr-3.5 rounded-input border border-border bg-background text-sm"
                  placeholder="Subham Mohanty"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy mb-1.5">
                {t("Create Password (min 8 chars)", "ପାସୱାର୍ଡ (ସର୍ବନିମ୍ନ ୮ ଅକ୍ଷର)")}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPass ? "text" : "password"}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-12 pl-10 pr-11 rounded-input border border-border bg-background text-sm"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted p-1"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <RippleButton
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-full bg-primary text-white font-semibold text-sm disabled:opacity-60"
            >
              {submitting ? t("Creating account...", "ଆକାଉଣ୍ଟ ତିଆରି ହେଉଛି...") : t("Create Free Account", "ଆକାଉଣ୍ଟ ଖୋଲନ୍ତୁ")}
            </RippleButton>
          </form>
        )}

        <p className="text-center text-sm text-ink-muted pt-2 border-t border-border">
          {t("Already have an account?", "ପୂର୍ବରୁ ଆକାଉଣ୍ଟ ଅଛି କି?")}{" "}
          <Link href="/login" className="font-semibold text-primary">
            {t("Login", "ଲଗଇନ୍")}
          </Link>
        </p>
      </div>
    </div>
  );
}
