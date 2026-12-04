"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, FileText, ClipboardCheck, Lock, ChevronRight } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { RippleButton, RippleLink } from "@/components/Ripple";

interface ResourceHit {
  id: string;
  titleEn: string;
  titleOd: string;
  descriptionEn: string;
  descriptionOd: string;
  type: string;
  accessPolicy: string;
}

interface QuizHit {
  id: string;
  titleEn: string;
  titleOd: string;
  totalMarks: number;
  access: string;
}

function SearchInner() {
  const params = useSearchParams();
  const router = useRouter();
  const { t } = useLanguage();
  const initialQ = params.get("q") || "";
  const [q, setQ] = useState(initialQ);
  const [resources, setResources] = useState<ResourceHit[]>([]);
  const [quizzes, setQuizzes] = useState<QuizHit[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const query = params.get("q") || "";
    setQ(query);
    if (!query.trim()) {
      setResources([]);
      setQuizzes([]);
      return;
    }
    setLoading(true);
    Promise.all([
      fetch(`/api/resources?q=${encodeURIComponent(query)}`).then((r) => r.json()),
      fetch(`/api/quizzes?q=${encodeURIComponent(query)}`).then((r) => r.json()),
    ])
      .then(([rJson, qJson]) => {
        if (rJson.ok) setResources(rJson.data.items || []);
        if (qJson.ok) setQuizzes(qJson.data.quizzes || []);
      })
      .finally(() => setLoading(false));
  }, [params]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <form onSubmit={handleSearch} className="relative">
        <Search className="w-4 h-4 text-ink-muted absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("Search books, notes, mock tests, PYQ...", "ବହି, ନୋଟ୍ସ, ମକ୍ ଟେଷ୍ଟ ଖୋଜନ୍ତୁ...")}
          className="w-full h-12 pl-11 pr-24 rounded-full bg-surface border border-border shadow-card text-sm"
        />
        <RippleButton
          type="submit"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 px-4 h-9 min-h-[36px] rounded-full bg-primary text-white text-xs font-semibold"
        >
          {t("Search", "ଖୋଜନ୍ତୁ")}
        </RippleButton>
      </form>

      {loading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-20 rounded-card bg-slate-200" />
          <div className="h-20 rounded-card bg-slate-200" />
        </div>
      ) : (
        <>
          {quizzes.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-sm font-bold text-navy uppercase tracking-wide">
                {t("Mock Tests & Quizzes", "ମକ୍ ଟେଷ୍ଟ")}
              </h2>
              {quizzes.map((qz) => (
                <RippleLink
                  key={qz.id}
                  href={`/quizzes/${qz.id}`}
                  className="bg-surface rounded-card border border-border p-4 flex items-center justify-between gap-3 shadow-card"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-primary flex items-center justify-center shrink-0">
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
              ))}
            </section>
          )}

          {resources.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-sm font-bold text-navy uppercase tracking-wide">
                {t("Study Materials & PDFs", "ଅଧ୍ୟୟନ ସାମଗ୍ରୀ")}
              </h2>
              {resources.map((r) => (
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
                      <div className="text-xs text-ink-muted truncate">{t(r.descriptionEn, r.descriptionOd)}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {r.accessPolicy !== "public_view_download" && <Lock className="w-4 h-4 text-warning" />}
                    <ChevronRight className="w-4 h-4 text-ink-muted" />
                  </div>
                </RippleLink>
              ))}
            </section>
          )}

          {initialQ.trim() && resources.length === 0 && quizzes.length === 0 && (
            <div className="bg-surface rounded-card border border-border p-8 text-center text-sm text-ink-muted">
              {t(`No results found for "${initialQ}"`, `"${initialQ}" ପାଇଁ କୌଣସି ଫଳାଫଳ ମିଳିଲା ନାହିଁ`)}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-6 text-center text-ink-muted">Loading search...</div>}>
      <SearchInner />
    </Suspense>
  );
}
