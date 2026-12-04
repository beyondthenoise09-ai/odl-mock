"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, ChevronRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { RippleLink } from "@/components/Ripple";

export default function ClassDetailPage({ params }: { params: { id: string } }) {
  const { t } = useLanguage();
  const [subjects, setSubjects] = useState<Array<{ id: string; nameEn: string; nameOd: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/public/classes/${params.id}/subjects`, { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) setSubjects(j.data.subjects || []);
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-navy">{t("Subjects", "ବିଷୟ ସମୂହ")}</h1>
      {loading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-16 rounded-card bg-slate-200" />
          <div className="h-16 rounded-card bg-slate-200" />
        </div>
      ) : subjects.length === 0 ? (
        <div className="bg-surface rounded-card border border-border p-8 text-center text-sm text-ink-muted">
          {t("No subjects published for this class yet.", "ଏହି ଶ୍ରେଣୀ ପାଇଁ କୌଣସି ବିଷୟ ନାହିଁ।")}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {subjects.map((sub) => (
            <RippleLink
              key={sub.id}
              href={`/subjects/${sub.id}`}
              className="bg-surface rounded-card border border-border p-4 flex items-center justify-between gap-3 shadow-card"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-primary flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
                <span className="font-bold text-navy">{t(sub.nameEn, sub.nameOd)}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-ink-muted" />
            </RippleLink>
          ))}
        </div>
      )}
    </div>
  );
}
