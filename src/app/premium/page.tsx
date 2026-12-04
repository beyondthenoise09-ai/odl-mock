"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Crown, CheckCircle2, ExternalLink, RefreshCw } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useLanguage } from "@/components/LanguageProvider";
import { RippleButton } from "@/components/Ripple";

export default function PremiumPage() {
  const { user, isPremium, refresh } = useAuth();
  const { t } = useLanguage();
  const [price, setPrice] = useState(199);
  const [days, setDays] = useState(365);
  const [order, setOrder] = useState<{
    orderId: string;
    payUrl: string;
    payAmount: number;
  } | null>(null);
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/public/settings")
      .then((r) => r.json())
      .then((j) => {
        if (j.ok && j.data?.settings) {
          setPrice(j.data.settings.premiumPriceInr || 199);
          setDays(j.data.settings.premiumDurationDays || 365);
        }
      })
      .catch(() => {});
  }, []);

  const startPayment = async () => {
    setError("");
    setStatusMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/payments/create", { method: "POST" });
      const json = await res.json();
      if (!json.ok) {
        setError(json.error?.message || "Could not start payment");
        return;
      }
      setOrder(json.data);
    } catch {
      setError("Network error while creating payment order");
    } finally {
      setLoading(false);
    }
  };

  const checkPayment = async () => {
    if (!order) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/payments/${encodeURIComponent(order.orderId)}`);
      const json = await res.json();
      if (json.ok && json.data?.verified) {
        setStatusMsg("Payment verified! Your Premium access is now active.");
        await refresh();
      } else {
        setStatusMsg(`Current status: ${json.data?.status || "PENDING"}. Complete UPI payment and check again.`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div className="bg-surface rounded-card border border-border shadow-soft p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
            <Crown className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-navy">
              {t("ODL MOCK Premium", "ODL MOCK ପ୍ରିମିୟମ୍")}
            </h1>
            <p className="text-sm text-ink-muted">
              {t("Unlock all Mock Tests, Chapter MCQs & Premium PDFs", "ସମସ୍ତ ମକ୍ ଟେଷ୍ଟ ଏବଂ ପ୍ରିମିୟମ୍ PDF ଅନଲକ୍ କରନ୍ତୁ")}
            </p>
          </div>
        </div>

        <ul className="space-y-2 text-sm text-ink pt-2">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
            <span>{t("Unlimited Mock Tests & Chapter-wise MCQ Practice", "ଅସୀମିତ ମକ୍ ଟେଷ୍ଟ ଏବଂ MCQ ଅଭ୍ୟାସ")}</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
            <span>{t("Premium Study Materials, Sample Papers & PYQs", "ପ୍ରିମିୟମ୍ ନୋଟ୍ସ, ନମୁନା ପ୍ରଶ୍ନପତ୍ର ଏବଂ PYQ")}</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
            <span>{t("Detailed Question-wise Review & Explanations", "ବିସ୍ତୃତ ଉତ୍ତର ଏବଂ ବ୍ୟାଖ୍ୟା")}</span>
          </li>
        </ul>

        <div className="p-4 rounded-input bg-primary-soft flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-primary uppercase">
              {days} {t("Days Access", "ଦିନର ଆକ୍ସେସ୍")}
            </div>
            <div className="text-2xl font-extrabold text-navy">₹{price}</div>
          </div>
          {isPremium ? (
            <span className="px-4 py-2 rounded-full bg-success text-white text-xs font-bold">
              {t("Active Premium", "ସକ୍ରିୟ ପ୍ରିମିୟମ୍")}
            </span>
          ) : null}
        </div>

        {error && <div className="p-3 rounded-input bg-red-50 text-danger text-sm">{error}</div>}
        {statusMsg && <div className="p-3 rounded-input bg-blue-50 text-navy text-sm font-medium">{statusMsg}</div>}

        {!user ? (
          <Link
            href="/login"
            className="w-full h-11 rounded-full bg-primary text-white font-semibold text-sm flex items-center justify-center"
          >
            {t("Login to Upgrade", "ଅପଗ୍ରେଡ୍ ପାଇଁ ଲଗଇନ୍ କରନ୍ତୁ")}
          </Link>
        ) : isPremium ? (
          <Link
            href="/dashboard"
            className="w-full h-11 rounded-full bg-navy text-white font-semibold text-sm flex items-center justify-center"
          >
            {t("Go to Student Dashboard", "ଡ୍ୟାସବୋର୍ଡକୁ ଯାଆନ୍ତୁ")}
          </Link>
        ) : !order ? (
          <RippleButton
            type="button"
            onClick={startPayment}
            disabled={loading}
            className="w-full h-11 rounded-full bg-primary text-white font-semibold text-sm disabled:opacity-60"
          >
            {loading ? t("Creating UPI Order...", "ଅର୍ଡର ତିଆରି ହେଉଛି...") : t(`Pay ₹${price} via UPI`, `UPI ଦ୍ୱାରା ₹${price} ପେମେଣ୍ଟ କରନ୍ତୁ`)}
          </RippleButton>
        ) : (
          <div className="space-y-3 pt-2 border-t border-border">
            <div className="text-xs text-ink-muted">
              Order ID: <span className="font-mono font-semibold text-navy">{order.orderId}</span> • Payable:{" "}
              <strong>₹{order.payAmount}</strong>
            </div>
            <a
              href={order.payUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 rounded-full bg-navy text-white font-semibold text-sm flex items-center justify-center gap-2"
            >
              <span>{t("Open UPI Payment Page", "UPI ପେମେଣ୍ଟ ପେଜ୍ ଖୋଲନ୍ତୁ")}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <RippleButton
              type="button"
              onClick={checkPayment}
              disabled={loading}
              className="w-full h-11 rounded-full border border-primary text-primary font-semibold text-sm flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{t("I Have Paid — Verify Now", "ମୁଁ ପେମେଣ୍ଟ କରିଛି — ଯାଞ୍ଚ କରନ୍ତୁ")}</span>
            </RippleButton>
          </div>
        )}
      </div>
    </div>
  );
}
