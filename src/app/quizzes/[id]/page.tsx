"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Award, AlertCircle, Lock, Play } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { RippleLink } from "@/components/Ripple";

interface QuizInfo {
  id: string;
  titleEn: string;
  titleOd: string;
  descriptionEn: string;
  descriptionOd: string;
  instructionsEn: string;
  instructionsOd: string;
  access: "public" | "premium";
  durationSeconds: number | null;
  totalMarks: number;
  negativeMarking: { enabled: boolean; perWrong: number };
  questionCount: number;
  canStart: boolean;
  accessReason: string | null;
}

export default function QuizInstructionsPage({ params }: { params: { id: string } }) {
  const { t } = useLanguage();
  const [quiz, setQuiz] = useState<QuizInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/quizzes/${params.id}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) setQuiz(j.data.quiz);
        else setError(j.error?.message || "Quiz not found");
      })
      .catch(() => setError("Failed to load quiz"))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return <div className="h-56 rounded-card bg-slate-200 animate-pulse" />;
  }

  if (error || !quiz) {
    return (
      <div className="bg-surface rounded-card border border-border p-6 text-center text-danger">
        {error || "Quiz not found"}
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto bg-surface rounded-card border border-border shadow-soft p-6 space-y-5">
      <div className="space-y-1">
        {quiz.access === "premium" && (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
            <Lock className="w-3 h-3" /> Premium
          </span>
        )}
        <h1 className="text-2xl font-extrabold text-navy">{t(quiz.titleEn, quiz.titleOd)}</h1>
        {quiz.descriptionEn && (
          <p className="text-sm text-ink-muted">{t(quiz.descriptionEn, quiz.descriptionOd)}</p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 rounded-input bg-background border border-border text-center">
          <div className="text-lg font-extrabold text-navy">{quiz.questionCount}</div>
          <div className="text-xs text-ink-muted">{t("Questions", "ପ୍ରଶ୍ନ")}</div>
        </div>
        <div className="p-3 rounded-input bg-background border border-border text-center">
          <div className="text-lg font-extrabold text-primary">{quiz.totalMarks}</div>
          <div className="text-xs text-ink-muted">{t("Total Marks", "ମୋଟ ମାର୍କ")}</div>
        </div>
        <div className="p-3 rounded-input bg-background border border-border text-center">
          <div className="text-lg font-extrabold text-navy flex items-center justify-center gap-1">
            <Clock className="w-4 h-4 text-primary" />
            {quiz.durationSeconds ? `${Math.round(quiz.durationSeconds / 60)}m` : "∞"}
          </div>
          <div className="text-xs text-ink-muted">{t("Duration", "ସମୟ")}</div>
        </div>
      </div>

      <div className="p-4 rounded-input bg-primary-soft space-y-2 text-sm text-navy">
        <div className="font-bold flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 text-primary" />
          <span>{t("Instructions", "ନିର୍ଦ୍ଦେଶାବଳୀ")}</span>
        </div>
        <p>{t(quiz.instructionsEn, quiz.instructionsOd)}</p>
        <div className="text-xs text-ink-muted flex items-center gap-1.5 pt-1">
          <Award className="w-3.5 h-3.5" />
          {quiz.negativeMarking.enabled
            ? t(
                `Negative marking: -${quiz.negativeMarking.perWrong} per wrong answer`,
                `ଭୁଲ ଉତ୍ତର ପାଇଁ -${quiz.negativeMarking.perWrong} ମାର୍କ କଟିବ`
              )
            : t("No negative marking", "କୌଣସି ନେଗେଟିଭ୍ ମାର୍କିଂ ନାହିଁ")}
        </div>
      </div>

      {quiz.canStart ? (
        <RippleLink
          href={`/quizzes/${quiz.id}/attempt`}
          className="w-full h-12 rounded-full bg-primary text-white font-bold text-sm flex items-center justify-center gap-2"
        >
          <Play className="w-4 h-4" />
          <span>{t("Start Test Now", "ଏବେ ଟେଷ୍ଟ ଆରମ୍ଭ କରନ୍ତୁ")}</span>
        </RippleLink>
      ) : (
        <div className="space-y-3">
          <div className="p-3 rounded-input bg-amber-50 border border-warning/30 text-sm text-navy">
            {quiz.accessReason || t("Login or upgrade to Premium to attempt this test.", "ଏହି ଟେଷ୍ଟ ପାଇଁ ଲଗଇନ୍ କିମ୍ବା ପ୍ରିମିୟମ୍ ଆବଶ୍ୟକ।")}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/login"
              className="h-11 rounded-full border border-primary text-primary font-semibold text-sm flex items-center justify-center"
            >
              {t("Login", "ଲଗଇନ୍")}
            </Link>
            <Link
              href="/premium"
              className="h-11 rounded-full bg-navy text-white font-semibold text-sm flex items-center justify-center"
            >
              {t("Get Premium", "ପ୍ରିମିୟମ୍ ନିଅନ୍ତୁ")}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
