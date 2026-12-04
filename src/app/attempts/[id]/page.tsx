"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, XCircle, MinusCircle } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface AttemptDetail {
  id: string;
  quizId: string;
  quizTitleEn: string;
  quizTitleOd: string;
  timeTakenSec: number;
  showExplanations: boolean;
  result: {
    totalMarks: number;
    obtainedMarks: number;
    percentage: number;
    correctCount: number;
    incorrectCount: number;
    unattemptedCount: number;
  };
  review: Array<{
    questionId: string;
    order: number;
    textEn: string;
    textOd: string;
    options: Array<{ labelEn: string; labelOd: string }>;
    correctIndex: number;
    selectedIndex: number | null;
    isCorrect: boolean;
    isAttempted: boolean;
    marksAwarded: number;
    maxMarks: number;
    explanationEn: string;
    explanationOd: string;
  }>;
}

export default function AttemptResultPage({ params }: { params: { id: string } }) {
  const { t } = useLanguage();
  const [attempt, setAttempt] = useState<AttemptDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/attempts/${params.id}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) setAttempt(j.data.attempt);
        else setError(j.error?.message || "Attempt not found");
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) return <div className="h-64 rounded-card bg-slate-200 animate-pulse" />;
  if (error || !attempt) {
    return (
      <div className="bg-surface rounded-card border border-border p-6 text-center text-danger">
        {error || "Attempt not found"}
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="bg-surface rounded-card border border-border shadow-soft p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-extrabold text-navy">
            {t(attempt.quizTitleEn, attempt.quizTitleOd)}
          </h1>
          <Link
            href={`/quizzes/${attempt.quizId}`}
            className="px-4 py-2 rounded-full bg-primary text-white text-xs font-semibold"
          >
            {t("Re-attempt", "ପୁଣି ପରୀକ୍ଷା ଦିଅନ୍ତୁ")}
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-input bg-primary-soft text-center">
            <div className="text-2xl font-extrabold text-primary">
              {attempt.result.obtainedMarks}/{attempt.result.totalMarks}
            </div>
            <div className="text-xs text-ink-muted">{attempt.result.percentage}%</div>
          </div>
          <div className="p-3 rounded-input bg-green-50 text-center">
            <div className="text-2xl font-extrabold text-success">{attempt.result.correctCount}</div>
            <div className="text-xs text-ink-muted">{t("Correct", "ସଠିକ୍")}</div>
          </div>
          <div className="p-3 rounded-input bg-red-50 text-center">
            <div className="text-2xl font-extrabold text-danger">{attempt.result.incorrectCount}</div>
            <div className="text-xs text-ink-muted">{t("Incorrect", "ଭୁଲ୍")}</div>
          </div>
          <div className="p-3 rounded-input bg-slate-100 text-center">
            <div className="text-2xl font-extrabold text-navy">{attempt.result.unattemptedCount}</div>
            <div className="text-xs text-ink-muted">{t("Skipped", "ଛାଡ଼ିଛନ୍ତି")}</div>
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-navy">{t("Question-wise Review", "ପ୍ରଶ୍ନଭିତ୍ତିକ ସମୀକ୍ଷା")}</h2>
        {attempt.review.map((q) => (
          <div key={q.questionId} className="bg-surface rounded-card border border-border p-5 space-y-3 shadow-card">
            <div className="flex items-start justify-between gap-2">
              <div className="font-semibold text-sm text-navy">
                Q{q.order}. {t(q.textEn, q.textOd)}
              </div>
              <span className="shrink-0 flex items-center gap-1 text-xs font-bold">
                {q.isCorrect ? (
                  <span className="text-success flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> +{q.marksAwarded}
                  </span>
                ) : q.isAttempted ? (
                  <span className="text-danger flex items-center gap-1">
                    <XCircle className="w-4 h-4" /> {q.marksAwarded}
                  </span>
                ) : (
                  <span className="text-ink-muted flex items-center gap-1">
                    <MinusCircle className="w-4 h-4" /> 0
                  </span>
                )}
              </span>
            </div>

            <div className="space-y-1.5 text-xs">
              {q.options.map((opt, idx) => {
                const isCorrectOpt = idx === q.correctIndex;
                const isSelectedOpt = idx === q.selectedIndex;
                let cls = "border-border bg-background text-ink";
                if (isCorrectOpt) cls = "border-success bg-green-50 text-success font-semibold";
                else if (isSelectedOpt) cls = "border-danger bg-red-50 text-danger font-semibold";

                return (
                  <div key={idx} className={`px-3 py-2 rounded-input border ${cls}`}>
                    ({String.fromCharCode(65 + idx)}) {t(opt.labelEn, opt.labelOd)}
                  </div>
                );
              })}
            </div>

            {attempt.showExplanations && (q.explanationEn || q.explanationOd) && (
              <div className="p-3 rounded-input bg-primary-soft text-xs text-navy">
                <strong>{t("Explanation:", "ବ୍ୟାଖ୍ୟା:")}</strong> {t(q.explanationEn, q.explanationOd)}
              </div>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
