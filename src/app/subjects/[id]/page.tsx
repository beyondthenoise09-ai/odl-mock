"use client";

import React, { useEffect, useState } from "react";
import { Layers, ChevronRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { RippleLink } from "@/components/Ripple";

export default function SubjectDetailPage({ params }: { params: { id: string } }) {
  const { t } = useLanguage();
  const [chapters, setChapters] = useState<Array<{ id: string; nameEn: string; nameOd: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/public/subjects/${params.id}/chapters`, { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) setChapters(j.data.chapters || []);
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-navy">{t("Chapters", "ଅଧ୍ୟାୟ ସମୂହ")}</h1>
      {loading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-16 rounded-card bg-slate-200" />
          <div className="h-16 rounded-card bg-slate-200" />
        </div>
      ) : chapters.length === 0 ? (
        <div className="bg-surface rounded-card border border-border p-8 text-center text-sm text-ink-muted">
          {t("No chapters published for this subject yet.", "ଏହି ବିଷୟ ପାଇଁ କୌଣସି ଅଧ୍ୟାୟ ନାହିଁ।")}
        </div>
      ) : (
        <div className="space-y-2.5">
          {chapters.map((ch, idx) => (
            <RippleLink
              key={ch.id}
              href={`/chapters/${ch.id}`}
              className="bg-surface rounded-card border border-border p-4 flex items-center justify-between gap-3 shadow-card"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center font-bold text-sm">
                  {idx + 1}
                </div>
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-ink-muted" />
                  <span className="font-bold text-navy">{t(ch.nameEn, ch.nameOd)}</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-ink-muted" />
            </RippleLink>
          ))}
        </div>
      )}
    </div>
  );
}
