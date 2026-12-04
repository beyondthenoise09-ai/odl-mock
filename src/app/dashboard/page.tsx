"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Award, BookOpen, Clock, Crown, ChevronRight, ClipboardCheck } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useLanguage } from "@/components/LanguageProvider";
import { RippleLink } from "@/components/Ripple";

interface ProgressData {
  totalAttempts: number;
  bestPercentage: number;
  averagePercentage: number;
  isPremium: boolean;
  entitlementExpiresAt: string | null;
  recentAttempts: Array<{
    id: string;
    quizId: string;
    quizTitleEn: string;
    quizTitleOd: string;
    obtainedMarks: number;
    totalMarks: number;
    percentage: number;
    submittedAt: string;
    timeTakenSec: number;
  }>;
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const [data, setData] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    fetch("/api/me/progress", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) setData(j.data);
      })
      .finally(() => setLoading(false));
  }, [user, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-24 rounded-card bg-slate-200" />
        <div className="grid grid-cols-3 gap-3">
          <div className="h-20 rounded-card bg-slate-200" />
          <div className="h-20 rounded-card bg-slate-200" />
          <div className="h-20 rounded-card bg-slate-200" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto bg-surface rounded-card border border-border p-6 text-center space-y-4">
        <h1 className="text-xl font-bold text-navy">{t("Student Dashboard", "ଛାତ୍ର ଡ୍ୟାସବୋର୍ଡ")}</h1>
        <p className="text-sm text-ink-muted">
          {t("Please login to track your mock test scores and progress.", "ଆପଣଙ୍କ ସ୍କୋର ଦେଖିବା ପାଇଁ ଲଗଇନ୍ କରନ୍ତୁ।")}
        </p>
        <Link href="/login" className="inline-flex px-6 py-2.5 rounded-full bg-primary text-white text-sm font-semibold">
          {t("Login", "ଲଗଇନ୍")}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-surface rounded-card border border-border shadow-card p-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-navy">
            {t(`Welcome, ${user.name}`, `ସ୍ୱାଗତ, ${user.name}`)}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">{user.email}</p>
        </div>
        {data?.isPremium ? (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
            <Crown className="w-3.5 h-3.5" />
            Premium
          </span>
        ) : (
          <RippleLink
            href="/premium"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-navy text-white text-xs font-semibold min-h-[36px]"
          >
            <Crown className="w-3.5 h-3.5 text-warning" />
            <span>{t("Upgrade", "ଅପଗ୍ରେଡ୍")}</span>
          </RippleLink>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-surface rounded-card border border-border p-4 text-center shadow-card">
          <div className="text-2xl font-extrabold text-navy">{data?.totalAttempts ?? 0}</div>
          <div className="text-xs text-ink-muted mt-0.5">{t("Attempts", "ପ୍ରୟାସ")}</div>
        </div>
        <div className="bg-surface rounded-card border border-border p-4 text-center shadow-card">
          <div className="text-2xl font-extrabold text-success">{data?.bestPercentage ?? 0}%</div>
          <div className="text-xs text-ink-muted mt-0.5">{t("Best Score", "ସର୍ବୋତ୍ତମ")}</div>
        </div>
        <div className="bg-surface rounded-card border border-border p-4 text-center shadow-card">
          <div className="text-2xl font-extrabold text-primary">{data?.averagePercentage ?? 0}%</div>
          <div className="text-xs text-ink-muted mt-0.5">{t("Average", "ହାରାହାରି")}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <RippleLink
          href="/classes"
          className="bg-surface rounded-card border border-border p-4 flex items-center gap-3 shadow-card"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-primary flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="font-bold text-sm text-navy">{t("Continue Learning", "ପଢ଼ା ଜାରି ରଖନ୍ତୁ")}</div>
        </RippleLink>
        <RippleLink
          href="/mock-tests"
          className="bg-surface rounded-card border border-border p-4 flex items-center gap-3 shadow-card"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div className="font-bold text-sm text-navy">{t("Take Mock Test", "ମକ୍ ଟେଷ୍ଟ ଦିଅନ୍ତୁ")}</div>
        </RippleLink>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-navy flex items-center gap-2">
            <Award className="w-4 h-4 text-primary" />
            <span>{t("Recent Quiz Attempts", "ସାମ୍ପ୍ରତିକ ଟେଷ୍ଟ ଫଳାଫଳ")}</span>
          </h2>
          <Link href="/attempts" className="text-xs font-semibold text-primary">
            {t("View All", "ସବୁ ଦେଖନ୍ତୁ")}
          </Link>
        </div>

        {!data?.recentAttempts.length ? (
          <div className="bg-surface rounded-card border border-border p-6 text-center text-sm text-ink-muted">
            {t("You haven't attempted any quiz yet.", "ଆପଣ ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ଟେଷ୍ଟ ଦେଇନାହାଁନ୍ତି।")}
          </div>
        ) : (
          <div className="space-y-2.5">
            {data.recentAttempts.map((a) => (
              <RippleLink
                key={a.id}
                href={`/attempts/${a.id}`}
                className="bg-surface rounded-card border border-border p-4 flex items-center justify-between gap-3 shadow-card"
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm text-navy truncate">
                    {t(a.quizTitleEn, a.quizTitleOd)}
                  </div>
                  <div className="text-xs text-ink-muted flex items-center gap-2 mt-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{Math.floor(a.timeTakenSec / 60)}m {a.timeTakenSec % 60}s</span>
                    <span>•</span>
                    <span>{new Date(a.submittedAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-3 py-1 rounded-full bg-primary-soft text-primary text-xs font-bold">
                    {a.obtainedMarks}/{a.totalMarks} ({a.percentage}%)
                  </span>
                  <ChevronRight className="w-4 h-4 text-ink-muted" />
                </div>
              </RippleLink>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
