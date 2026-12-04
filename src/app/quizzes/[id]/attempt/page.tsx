"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Flag, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { RippleButton } from "@/components/Ripple";

interface QuestionItem {
  id: string;
  order: number;
  textEn: string;
  textOd: string;
  options: Array<{ labelEn: string; labelOd: string }>;
  marks: number;
}

interface QuizMeta {
  id: string;
  titleEn: string;
  titleOd: string;
  durationSeconds: number | null;
}

export default function QuizAttemptPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { t } = useLanguage();
  const [quiz, setQuiz] = useState<QuizMeta | null>(null);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const startedAtRef = useRef<string>(new Date().toISOString());
  const idempotencyKeyRef = useRef<string>(
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  useEffect(() => {
    fetch(`/api/quizzes/${params.id}?includeQuestions=true`, { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (!j.ok) {
          setError(j.error?.message || "Unable to start quiz");
          return;
        }
        setQuiz(j.data.quiz);
        setQuestions(j.data.questions || []);
        if (j.data.quiz?.durationSeconds) {
          setSecondsLeft(j.data.quiz.durationSeconds);
        }
        startedAtRef.current = new Date().toISOString();
      })
      .catch(() => setError("Failed to load quiz"))
      .finally(() => setLoading(false));
  }, [params.id]);

  const submitQuiz = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const payload = {
        idempotencyKey: idempotencyKeyRef.current,
        startedAt: startedAtRef.current,
        answers: questions.map((q) => ({
          questionId: q.id,
          selectedIndex: answers[q.id] ?? null,
        })),
      };
      const res = await fetch(`/api/quizzes/${params.id}/attempts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(json.error?.message || "Submission failed");
        setSubmitting(false);
        return;
      }
      router.replace(`/attempts/${json.data.attemptId}`);
    } catch {
      setError("Network error during submission");
      setSubmitting(false);
    }
  }, [submitting, questions, answers, params.id, router]);

  useEffect(() => {
    if (secondsLeft === null) return;
    if (secondsLeft <= 0) {
      submitQuiz();
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft, submitQuiz]);

  const counts = useMemo(() => {
    let answered = 0;
    let review = 0;
    for (const q of questions) {
      if (answers[q.id] !== undefined && answers[q.id] !== null) answered++;
      if (marked[q.id]) review++;
    }
    return { answered, review, unanswered: questions.length - answered };
  }, [questions, answers, marked]);

  if (loading) {
    return <div className="h-72 rounded-card bg-slate-200 animate-pulse" />;
  }

  if (error || !quiz || questions.length === 0) {
    return (
      <div className="bg-surface rounded-card border border-border p-6 text-center space-y-3">
        <p className="text-danger font-medium">{error || "No questions available."}</p>
        <RippleButton
          type="button"
          onClick={() => router.back()}
          className="px-5 py-2 rounded-full bg-primary text-white text-sm font-semibold"
        >
          Go Back
        </RippleButton>
      </div>
    );
  }

  const q = questions[currentIdx];
  const selected = answers[q.id] ?? null;
  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Top Quiz Bar */}
      <div className="bg-surface rounded-card border border-border shadow-card p-3.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="font-bold text-navy text-sm truncate">{t(quiz.titleEn, quiz.titleOd)}</div>
          <div className="text-xs text-ink-muted">
            Q {currentIdx + 1} / {questions.length} • {q.marks} {t("Marks", "ମାର୍କ")}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {secondsLeft !== null && (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
                secondsLeft < 60 ? "bg-red-50 text-danger" : "bg-primary-soft text-primary"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {formatClock(secondsLeft)}
            </span>
          )}
          <RippleButton
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="px-4 py-2 rounded-full bg-navy text-white text-xs font-semibold min-h-[36px]"
          >
            {t("Submit", "ଦାଖଲ")}
          </RippleButton>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-surface rounded-card border border-border shadow-soft p-5 space-y-4">
        <div className="space-y-1.5">
          <p className="font-semibold text-navy text-base leading-relaxed">{q.textEn}</p>
          {q.textOd && q.textOd !== q.textEn && (
            <p className="font-oriya text-ink text-base leading-relaxed">{q.textOd}</p>
          )}
        </div>

        <div className="space-y-2.5">
          {q.options.map((opt, idx) => {
            const active = selected === idx;
            return (
              <RippleButton
                key={idx}
                type="button"
                onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                className={`w-full text-left p-3.5 rounded-input border transition-colors flex items-start gap-3 ${
                  active
                    ? "border-primary bg-primary-soft text-navy font-semibold"
                    : "border-border bg-background hover:border-primary/40"
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                    active ? "bg-primary text-white" : "bg-surface border border-border text-ink-muted"
                  }`}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                <div className="text-sm">
                  <div>{opt.labelEn}</div>
                  {opt.labelOd && opt.labelOd !== opt.labelEn && (
                    <div className="text-xs text-ink-muted mt-0.5">{opt.labelOd}</div>
                  )}
                </div>
              </RippleButton>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
          <div className="flex items-center gap-2">
            <RippleButton
              type="button"
              onClick={() => setMarked((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
              className={`px-3.5 py-2 rounded-full border text-xs font-semibold flex items-center gap-1.5 ${
                marked[q.id]
                  ? "bg-amber-50 border-warning text-amber-800"
                  : "border-border text-ink-muted"
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              <span>{marked[q.id] ? t("Marked", "ଚିହ୍ନିତ") : t("Mark for Review", "ସମୀକ୍ଷା ପାଇଁ ଚିହ୍ନ")}</span>
            </RippleButton>
            {selected !== null && (
              <button
                type="button"
                onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: null }))}
                className="text-xs text-ink-muted underline px-2 min-h-[44px]"
              >
                {t("Clear", "ସଫା")}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <RippleButton
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="px-4 py-2 rounded-full border border-border text-xs font-semibold disabled:opacity-40 flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{t("Prev", "ପୂର୍ବ")}</span>
            </RippleButton>
            <RippleButton
              type="button"
              disabled={currentIdx === questions.length - 1}
              onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
              className="px-4 py-2 rounded-full bg-primary text-white text-xs font-semibold disabled:opacity-40 flex items-center gap-1"
            >
              <span>{t("Next", "ପରବର୍ତ୍ତୀ")}</span>
              <ChevronRight className="w-4 h-4" />
            </RippleButton>
          </div>
        </div>
      </div>

      {/* Question Palette */}
      <div className="bg-surface rounded-card border border-border p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
          <span className="font-bold text-navy">{t("Question Palette", "ପ୍ରଶ୍ନ ପ୍ୟାଲେଟ୍")}</span>
          <div className="flex items-center gap-3">
            <span>Answered: {counts.answered}</span>
            <span>Review: {counts.review}</span>
            <span>Unanswered: {counts.unanswered}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {questions.map((item, idx) => {
            const isAnswered = answers[item.id] !== undefined && answers[item.id] !== null;
            const isMarked = Boolean(marked[item.id]);
            const isCurrent = idx === currentIdx;

            let colorCls = "bg-surface border-border text-ink";
            if (isMarked) colorCls = "bg-warning border-warning text-white";
            else if (isAnswered) colorCls = "bg-primary border-primary text-white";

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`w-10 h-10 rounded-xl border text-xs font-bold transition-all ${colorCls} ${
                  isCurrent ? "ring-2 ring-navy ring-offset-2" : ""
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 bg-navy/50 flex items-center justify-center p-4">
          <div className="bg-surface rounded-card max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-navy font-bold text-lg">
              <CheckCircle2 className="w-5 h-5 text-primary" />
              <span>{t("Submit Test?", "ଟେଷ୍ଟ ଦାଖଲ କରିବେ କି?")}</span>
            </div>
            <p className="text-sm text-ink-muted">
              Answered: <strong>{counts.answered}</strong> / {questions.length}. Unanswered:{" "}
              <strong>{counts.unanswered}</strong>.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <RippleButton
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="h-11 rounded-full border border-border text-sm font-semibold"
              >
                {t("Cancel", "ବାତିଲ୍")}
              </RippleButton>
              <RippleButton
                type="button"
                disabled={submitting}
                onClick={submitQuiz}
                className="h-11 rounded-full bg-primary text-white text-sm font-semibold disabled:opacity-50"
              >
                {submitting ? t("Submitting...", "ଦାଖଲ ହେଉଛି...") : t("Confirm", "ନିଶ୍ଚିତ")}
              </RippleButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
