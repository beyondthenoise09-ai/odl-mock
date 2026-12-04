"use client";

import React, { useEffect, useState } from "react";

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    brand: "ODL MOCK",
    presentedBy: "ODISHA LEARNERS",
    taglineEn: "Your Board Exam. Before the Board Exam.",
    taglineOd: "ଆପଣଙ୍କ ବୋର୍ଡ ପରୀକ୍ଷା। ବୋର୍ଡ ପରୀକ୍ଷା ପୂର୍ବରୁ।",
    contactEmail: "support@odishalearners.in",
    youtubeUrl: "https://youtube.com",
    telegramUrl: "https://t.me",
    premiumBannerTitleEn: "Practice Sets & Mock Tests",
    premiumBannerTitleOd: "ଅଭ୍ୟାସ ସେଟ୍ ଏବଂ ମକ୍ ଟେଷ୍ଟ",
    premiumBannerSubtitleEn: "Prepare Like a Topper",
    premiumBannerSubtitleOd: "ଟପର୍ ଭଳି ପ୍ରସ୍ତୁତି କରନ୍ତୁ",
    premiumPriceInr: 199,
    premiumDurationDays: 365,
    aboutHtml: "",
    privacyHtml: "",
    termsHtml: "",
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (j.ok && j.data?.settings) {
          setForm((prev) => ({ ...prev, ...j.data.settings }));
        }
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        premiumPriceInr: Number(form.premiumPriceInr),
        premiumDurationDays: Number(form.premiumDurationDays),
      }),
    });
    const j = await res.json();
    if (j.ok) setSaved(true);
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-navy">Website Settings</h1>
      {saved && <div className="p-3 rounded-input bg-green-50 text-success text-sm">Settings saved!</div>}

      <form onSubmit={handleSave} className="bg-surface rounded-card border border-border p-5 space-y-4 shadow-card">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-navy block mb-1">YouTube URL</label>
            <input type="url" required value={form.youtubeUrl} onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })} className="w-full h-10 px-3 rounded-input border border-border text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-navy block mb-1">Telegram URL</label>
            <input type="url" required value={form.telegramUrl} onChange={(e) => setForm({ ...form, telegramUrl: e.target.value })} className="w-full h-10 px-3 rounded-input border border-border text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-navy block mb-1">Contact Email</label>
            <input type="email" required value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className="w-full h-10 px-3 rounded-input border border-border text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-navy block mb-1">Premium Price (INR)</label>
            <input type="number" required value={form.premiumPriceInr} onChange={(e) => setForm({ ...form, premiumPriceInr: Number(e.target.value) })} className="w-full h-10 px-3 rounded-input border border-border text-sm" />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-navy block mb-1">About Page HTML</label>
          <textarea rows={3} value={form.aboutHtml} onChange={(e) => setForm({ ...form, aboutHtml: e.target.value })} className="w-full p-3 rounded-input border border-border text-xs font-mono" />
        </div>
        <div>
          <label className="text-xs font-semibold text-navy block mb-1">Privacy Policy HTML</label>
          <textarea rows={3} value={form.privacyHtml} onChange={(e) => setForm({ ...form, privacyHtml: e.target.value })} className="w-full p-3 rounded-input border border-border text-xs font-mono" />
        </div>
        <div>
          <label className="text-xs font-semibold text-navy block mb-1">Terms &amp; Conditions HTML</label>
          <textarea rows={3} value={form.termsHtml} onChange={(e) => setForm({ ...form, termsHtml: e.target.value })} className="w-full p-3 rounded-input border border-border text-xs font-mono" />
        </div>

        <button type="submit" className="px-6 h-11 rounded-full bg-primary text-white text-sm font-semibold">
          Save Settings
        </button>
      </form>
    </div>
  );
}
