"use client";

import React, { useEffect, useState } from "react";
import { FileText, ClipboardCheck, Lock, ChevronRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { RippleLink } from "@/components/Ripple";

export default function ChapterDetailPage({ params }: { params: { id: string } }) {
  const { t } = useLanguage();
  const [resources, setResources] = useState<Array<{
    id: string;
    titleEn: string;
    titleOd: string;
    descriptionEn: string;
    descriptionOd: string;
    type: string;
    accessPolicy: string;
  }>>([]);
  const [quizzes, setQuizzes] = useState<Array<{
    id: string;
    titleEn: string;
    titleOd: string;
    totalMarks: number;
    access: string;
  }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/resources?chapterId=${params.id}`, { cache: "no-store" }).then((r) => r.json()),
      fetch(`/api/quizzes?chapterId=${params.id}`, { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([rJson, qJson]) => {
        if (rJson.ok) setResources(rJson.data.items || []);
        if (qJson.ok) setQuizzes(qJson.data.quizzes || []);
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy">{t("Chapter Content", "ଅଧ୍ୟାୟ ସାମଗ୍ରୀ")}</h1>

      {loading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-20 rounded-card bg-slate-200" />
          <div className="h-20 rounded-card bg-slate-200" />
        </div>
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="text-base font-bold text-navy">{t("Study Materials & PDFs", "ଅଧ୍ୟୟନ ସାମଗ୍ରୀ")}</h2>
            {resources.length === 0 ? (
              <div className="bg-surface rounded-card border border-border p-5 text-sm text-ink-muted">
                {t("No study materials in this chapter yet.", "ଏହି ଅଧ୍ୟାୟରେ କୌଣସି ସାମଗ୍ରୀ ନାହିଁ।")}
              </div>
            ) : (
              resources.map((r) => (
                <RippleLink
                  key={r.id}
                  href={`/read/${r.id}`}
                  className="bg-surface rounded-card border border-border p-4 flex items-center justify-between gap-3 shadow-card"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-sky-50 text-primary flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-navy text-sm truncate">{t(r.titleEn, r.titleOd)}</div>
                      <div className="text-xs text-ink-muted uppercase">{r.type}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {r.accessPolicy !== "public_view_download" && <Lock className="w-4 h-4 text-warning" />}
                    <ChevronRight className="w-4 h-4 text-ink-muted" />
                  </div>
                </RippleLink>
              ))
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-navy">{t("Chapter Quizzes & MCQs", "ଅଧ୍ୟାୟ MCQ ଟେଷ୍ଟ")}</h2>
            {quizzes.length === 0 ? (
              <div className="bg-surface rounded-card border border-border p-5 text-sm text-ink-muted">
                {t("No quizzes in this chapter yet.", "ଏହି ଅଧ୍ୟାୟରେ କୌଣସି ଟେଷ୍ଟ ନାହିଁ।")}
              </div>
            ) : (
              quizzes.map((qz) => (
                <RippleLink
                  key={qz.id}
                  href={`/quizzes/${qz.id}`}
                  className="bg-surface rounded-card border border-border p-4 flex items-center justify-between gap-3 shadow-card"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                      <ClipboardCheck className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-navy text-sm truncate">{t(qz.titleEn, qz.titleOd)}</div>
                      <div className="text-xs text-ink-muted">{qz.totalMarks} Marks</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {qz.access === "premium" && <Lock className="w-4 h-4 text-warning" />}
                    <ChevronRight className="w-4 h-4 text-ink-muted" />
                  </div>
                </RippleLink>
              ))
            )}
          </section>
        </>
      )}
    </div>
  );
}
