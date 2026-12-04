"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useLanguage } from "@/components/LanguageProvider";
import { RippleButton } from "@/components/Ripple";

export default function LoginPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const { t } = useLanguage();
  const [step, setStep] = useState<"email" | "password">("email");
  const [email, setEmail] = useState("");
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
    setStep("password");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(json.error?.message || "Login failed");
        return;
      }
      await refresh();
      const role = json.data?.user?.role;
      if (role && ["editor", "admin", "superadmin"].includes(role)) {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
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
          <ShieldCheck className="w-3.5 h-3.5" /> ODL MOCK • ODISHA LEARNERS
        </span>
        <h1 className="text-2xl font-extrabold">{t("Welcome Back", "ସ୍ୱାଗତ")}</h1>
        <p className="text-xs text-blue-100 mt-1">
          {t("Continue with your email to access mock tests & notes", "ମକ୍ ଟେଷ୍ଟ ଏବଂ ନୋଟ୍ସ ପାଇଁ ଇମେଲ୍ ଦ୍ୱାରା ଲଗଇନ୍ କରନ୍ତୁ")}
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
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-semibold text-navy">
                  {t("Password", "ପାସୱାର୍ଡ")}
                </label>
                <Link href="/forgot-password" className="text-xs font-semibold text-primary">
                  {t("Forgot password?", "ପାସୱାର୍ଡ ଭୁଲିଗଲେ କି?")}
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPass ? "text" : "password"}
                  required
                  autoFocus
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
              {submitting ? t("Signing in...", "ସାଇନ୍ ଇନ୍ ହେଉଛି...") : t("Login to ODL MOCK", "ଲଗଇନ୍ କରନ୍ତୁ")}
            </RippleButton>
          </form>
        )}

        <p className="text-center text-sm text-ink-muted pt-2 border-t border-border">
          {t("New to ODL MOCK?", "ନୂଆ ଛାତ୍ର କି?")}{" "}
          <Link href="/register" className="font-semibold text-primary">
            {t("Sign Up Free", "ମାଗଣା ପଞ୍ଜୀକରଣ")}
          </Link>
        </p>
      </div>
    </div>
  );
}
