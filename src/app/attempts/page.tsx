"use client";

import React, { useEffect, useState } from "react";
import { Clock, ChevronRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { RippleLink } from "@/components/Ripple";

interface AttemptSummary {
  id: string;
  quizTitleEn: string;
  quizTitleOd: string;
  timeTakenSec: number;
  submittedAt: string;
  result: {
    obtainedMarks: number;
    totalMarks: number;
    percentage: number;
  };
}

export default function AttemptsListPage() {
  const { t } = useLanguage();
  const [attempts, setAttempts] = useState<AttemptSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/attempts", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) setAttempts(j.data.attempts || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-navy">{t("Attempt History", "ପରୀକ୍ଷା ଇତିହାସ")}</h1>
      {loading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-20 rounded-card bg-slate-200" />
          <div className="h-20 rounded-card bg-slate-200" />
        </div>
      ) : attempts.length === 0 ? (
        <div className="bg-surface rounded-card border border-border p-8 text-center text-sm text-ink-muted">
          {t("No attempts recorded yet.", "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ପ୍ରୟାସ ନାହିଁ।")}
        </div>
      ) : (
        <div className="space-y-2.5">
          {attempts.map((a) => (
            <RippleLink
              key={a.id}
              href={`/attempts/${a.id}`}
              className="bg-surface rounded-card border border-border p-4 flex items-center justify-between gap-3 shadow-card"
            >
              <div>
                <div className="font-bold text-sm text-navy">{t(a.quizTitleEn, a.quizTitleOd)}</div>
                <div className="text-xs text-ink-muted flex items-center gap-2 mt-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{Math.floor(a.timeTakenSec / 60)}m {a.timeTakenSec % 60}s</span>
                  <span>•</span>
                  <span>{new Date(a.submittedAt).toLocaleString()}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-primary-soft text-primary text-xs font-bold">
                  {a.result.obtainedMarks}/{a.result.totalMarks} ({a.result.percentage}%)
                </span>
                <ChevronRight className="w-4 h-4 text-ink-muted" />
              </div>
            </RippleLink>
          ))}
        </div>
      )}
    </div>
  );
}
