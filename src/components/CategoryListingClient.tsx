"use client";

import React, { useEffect, useState } from "react";
import { FileText, ClipboardCheck, Lock, ChevronRight } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { RippleLink } from "./Ripple";

interface ClassOption {
  id: string;
  nameEn: string;
  nameOd: string;
}

interface ResourceItem {
  id: string;
  titleEn: string;
  titleOd: string;
  descriptionEn: string;
  descriptionOd: string;
  type: string;
  accessPolicy: string;
  hasPdf: boolean;
  hasText: boolean;
}

interface QuizItem {
  id: string;
  titleEn: string;
  titleOd: string;
  totalMarks: number;
  durationSeconds: number | null;
  access: string;
}

export function CategoryListingClient({
  slug,
  titleEn,
  titleOd,
  includeQuizzes = false,
}: {
  slug?: string;
  titleEn: string;
  titleOd: string;
  includeQuizzes?: boolean;
}) {
  const { t } = useLanguage();
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/public/classes")
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) setClasses(j.data.classes || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (slug) qs.set("categorySlug", slug);
    if (selectedClass) qs.set("classId", selectedClass);

    const qQs = new URLSearchParams();
    if (selectedClass) qQs.set("classId", selectedClass);

    Promise.all([
      fetch(`/api/resources?${qs.toString()}`, { cache: "no-store" }).then((r) => r.json()),
      includeQuizzes
        ? fetch(`/api/quizzes?${qQs.toString()}`, { cache: "no-store" }).then((r) => r.json())
        : Promise.resolve({ ok: true, data: { quizzes: [] } }),
    ])
      .then(([rJson, qJson]) => {
        if (rJson.ok) setResources(rJson.data.items || []);
        if (qJson.ok) setQuizzes(qJson.data.quizzes || []);
      })
      .finally(() => setLoading(false));
  }, [slug, selectedClass, includeQuizzes]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-navy">{t(titleEn, titleOd)}</h1>
        <select
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
          className="h-10 px-3 rounded-input border border-border bg-surface text-sm"
        >
          <option value="">{t("All Classes", "ସମସ୍ତ ଶ୍ରେଣୀ")}</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {t(c.nameEn, c.nameOd)}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-20 rounded-card bg-slate-200" />
          <div className="h-20 rounded-card bg-slate-200" />
        </div>
      ) : (
        <div className="space-y-4">
          {includeQuizzes && quizzes.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-sm font-bold uppercase text-ink-muted">
                {t("Interactive Tests", "ଅନଲାଇନ୍ ଟେଷ୍ଟ")}
              </h2>
              {quizzes.map((qz) => (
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
                      <div className="text-xs text-ink-muted">
                        {qz.totalMarks} Marks {qz.durationSeconds ? `• ${Math.round(qz.durationSeconds / 60)} min` : ""}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {qz.access === "premium" && <Lock className="w-4 h-4 text-warning" />}
                    <ChevronRight className="w-4 h-4 text-ink-muted" />
                  </div>
                </RippleLink>
              ))}
            </section>
          )}

          <section className="space-y-2.5">
            {resources.length === 0 && (!includeQuizzes || quizzes.length === 0) ? (
              <div className="bg-surface rounded-card border border-border p-8 text-center text-sm text-ink-muted">
                {t("No content published in this category yet.", "ଏହି ବର୍ଗରେ ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ବିଷୟବସ୍ତୁ ନାହିଁ।")}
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
                      <div className="text-xs text-ink-muted truncate">
                        {t(r.descriptionEn, r.descriptionOd) || r.type.toUpperCase()}
                      </div>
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
        </div>
      )}
    </div>
  );
}
