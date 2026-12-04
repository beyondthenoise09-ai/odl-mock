"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Crown, LogOut } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useLanguage } from "@/components/LanguageProvider";
import { RippleButton } from "@/components/Ripple";

export default function ProfilePage() {
  const router = useRouter();
  const { user, isPremium, refresh, logout } = useAuth();
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [classes, setClasses] = useState<Array<{ id: string; nameEn: string; nameOd: string }>>([]);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name);
      setSelectedClassId(user.selectedClassId || "");
    }
    fetch("/api/public/classes")
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) setClasses(j.data.classes || []);
      })
      .catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto bg-surface rounded-card border border-border p-6 text-center space-y-3">
        <p className="text-sm text-ink-muted">{t("Please login to view your profile.", "ପ୍ରୋଫାଇଲ୍ ଦେଖିବା ପାଇଁ ଲଗଇନ୍ କରନ୍ତୁ।")}</p>
        <Link href="/login" className="inline-flex px-6 py-2.5 rounded-full bg-primary text-white text-sm font-semibold">
          {t("Login", "ଲଗଇନ୍")}
        </Link>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setErr("");
    const payload: Record<string, unknown> = {
      name,
      selectedClassId: selectedClassId || null,
    };
    if (newPassword) {
      payload.currentPassword = currentPassword;
      payload.newPassword = newPassword;
    }
    const res = await fetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!json.ok) {
      setErr(json.error?.message || "Update failed");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setMsg("Profile updated successfully.");
    await refresh();
  };

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div className="bg-surface rounded-card border border-border shadow-soft p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-extrabold text-navy">{t("My Profile", "ମୋ ପ୍ରୋଫାଇଲ୍")}</h1>
          {isPremium ? (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
              <Crown className="w-3.5 h-3.5" /> Premium
            </span>
          ) : (
            <Link href="/premium" className="text-xs font-semibold text-primary">
              {t("Get Premium", "ପ୍ରିମିୟମ୍ ନିଅନ୍ତୁ")}
            </Link>
          )}
        </div>

        {msg && <div className="p-3 rounded-input bg-green-50 text-success text-sm">{msg}</div>}
        {err && <div className="p-3 rounded-input bg-red-50 text-danger text-sm">{err}</div>}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-navy mb-1">{t("Full Name", "ନାମ")}</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-input border border-border bg-background text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-navy mb-1">{t("Selected Class", "ଶ୍ରେଣୀ")}</label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full h-11 px-3.5 rounded-input border border-border bg-background text-sm"
            >
              <option value="">{t("Select Class", "ଶ୍ରେଣୀ ବାଛନ୍ତୁ")}</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {t(c.nameEn, c.nameOd)}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-3 border-t border-border space-y-3">
            <div className="text-xs font-bold uppercase text-ink-muted">
              {t("Change Password (optional)", "ପାସୱାର୍ଡ ବଦଳାନ୍ତୁ")}
            </div>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder={t("Current password", "ବର୍ତ୍ତମାନର ପାସୱାର୍ଡ")}
              className="w-full h-11 px-3.5 rounded-input border border-border bg-background text-sm"
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder={t("New password (min 8 chars)", "ନୂଆ ପାସୱାର୍ଡ")}
              className="w-full h-11 px-3.5 rounded-input border border-border bg-background text-sm"
            />
          </div>

          <RippleButton
            type="submit"
            className="w-full h-11 rounded-full bg-primary text-white text-sm font-semibold"
          >
            {t("Save Changes", "ସେଭ୍ କରନ୍ତୁ")}
          </RippleButton>
        </form>

        <RippleButton
          type="button"
          onClick={async () => {
            await logout();
            router.push("/");
          }}
          className="w-full h-11 rounded-full border border-border text-danger text-sm font-semibold flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          <span>{t("Logout", "ଲଗଆଉଟ୍")}</span>
        </RippleButton>
      </div>
    </div>
  );
}
