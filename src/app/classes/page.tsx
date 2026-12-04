"use client";

import React, { useEffect, useState } from "react";
import { GraduationCap, ChevronRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { RippleLink } from "@/components/Ripple";

interface ClassItem {
  id: string;
  sessionYear: string;
  nameEn: string;
  nameOd: string;
  descriptionEn: string;
  descriptionOd: string;
}

export default function ClassesPage() {
  const { t } = useLanguage();
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/public/classes", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) setClasses(j.data.classes || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">{t("Classes", "ଶ୍ରେଣୀ ସମୂହ")}</h1>
        <p className="text-sm text-ink-muted">
          {t("Select your class to browse subjects, chapters, notes & mock tests.", "ଆପଣଙ୍କ ଶ୍ରେଣୀ ବାଛନ୍ତୁ।")}
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-pulse">
          <div className="h-20 rounded-card bg-slate-200" />
          <div className="h-20 rounded-card bg-slate-200" />
        </div>
      ) : classes.length === 0 ? (
        <div className="bg-surface rounded-card border border-border p-8 text-center text-sm text-ink-muted">
          {t("No classes published yet.", "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ଶ୍ରେଣୀ ପ୍ରକାଶିତ ହୋଇନାହିଁ।")}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {classes.map((cls) => (
            <RippleLink
              key={cls.id}
              href={`/classes/${cls.id}`}
              className="bg-surface rounded-card border border-border p-4 flex items-center justify-between gap-3 shadow-card hover:border-primary/40"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-navy truncate">{t(cls.nameEn, cls.nameOd)}</div>
                  <div className="text-xs text-ink-muted">{cls.sessionYear}</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-ink-muted shrink-0" />
            </RippleLink>
          ))}
        </div>
      )}
    </div>
  );
}
