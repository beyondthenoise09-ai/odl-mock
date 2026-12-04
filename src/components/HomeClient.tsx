"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  Search,
  ArrowRight,
  Youtube,
  Send,
  Trophy,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { CategoryIcon } from "./CategoryIcon";
import { RippleButton, RippleLink } from "./Ripple";

interface BannerItem {
  id: string;
  imageUrl: string;
  badgeEn?: string;
  badgeOd?: string;
  headingEn: string;
  headingOd: string;
  descriptionEn: string;
  descriptionOd: string;
  ctaLabelEn: string;
  ctaLabelOd: string;
  ctaUrl: string;
}

interface CategoryItem {
  id: string;
  slug: string;
  nameEn: string;
  nameOd: string;
  descriptionEn: string;
  descriptionOd: string;
  iconKey: string;
  iconImageUrl?: string | null;
}

interface SiteSettings {
  youtubeUrl: string;
  telegramUrl: string;
  premiumBannerTitleEn: string;
  premiumBannerTitleOd: string;
  premiumBannerSubtitleEn: string;
  premiumBannerSubtitleOd: string;
  taglineEn: string;
  taglineOd: string;
}

function getCategoryHref(slug: string): string {
  switch (slug) {
    case "syllabus":
      return "/syllabus";
    case "books":
      return "/books";
    case "mock-test":
      return "/mock-tests";
    case "chapter-wise-mcq":
      return "/practice-sets";
    case "sample-paper":
      return "/sample-papers";
    case "pyq-bank":
      return "/pyq-bank";
    default:
      return `/categories/${slug}`;
  }
}

export function HomeClient() {
  const router = useRouter();
  const { t } = useLanguage();
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [bRes, cRes, sRes] = await Promise.all([
          fetch("/api/public/banners", { cache: "no-store" }),
          fetch("/api/public/categories?home=true", { cache: "no-store" }),
          fetch("/api/public/settings", { cache: "no-store" }),
        ]);
        const [bJson, cJson, sJson] = await Promise.all([
          bRes.json(),
          cRes.json(),
          sRes.json(),
        ]);
        if (!active) return;
        if (bJson.ok) setBanners(bJson.data.banners || []);
        if (cJson.ok) setCategories(cJson.data.categories || []);
        if (sJson.ok) setSettings(sJson.data.settings || null);
      } catch {
        if (active) setError(t("Failed to load homepage content.", "ମୁଖ୍ୟ ପୃଷ୍ଠା ଲୋଡ୍ ହୋଇପାରିଲା ନାହିଁ।"));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [t]);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [banners.length]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse max-w-xl mx-auto">
        <div className="aspect-video w-full rounded-card bg-slate-200" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-14 rounded-card bg-slate-200" />
          <div className="h-14 rounded-card bg-slate-200" />
        </div>
        <div className="h-12 rounded-full bg-slate-200" />
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-20 rounded-card bg-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto bg-surface border border-danger/20 rounded-card p-6 text-center space-y-3">
        <p className="text-danger font-medium">{error}</p>
        <RippleButton
          type="button"
          onClick={() => window.location.reload()}
          className="px-5 py-2 rounded-full bg-primary text-white text-sm font-semibold"
        >
          {t("Retry", "ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ")}
        </RippleButton>
      </div>
    );
  }

  const currentBanner = banners[slideIdx];

  return (
    <div className="max-w-xl mx-auto space-y-4">
      {/* 1. Large Promotional Banner Slider (16:9 admin thumbnail) */}
      <section aria-label="Featured Banners">
        {banners.length > 0 && currentBanner ? (
          <div className="relative rounded-card overflow-hidden bg-surface shadow-soft border border-border/60">
            <div className="relative aspect-video w-full bg-gradient-to-br from-blue-50 via-white to-sky-100">
              {currentBanner.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={currentBanner.imageUrl}
                  alt={t(currentBanner.headingEn, currentBanner.headingOd) || "ODL MOCK Banner"}
                  className="w-full h-full object-cover"
                />
              ) : null}

              {(currentBanner.headingEn || currentBanner.descriptionEn) && (
                <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/75 to-transparent p-5 flex flex-col justify-center">
                  {currentBanner.badgeEn && (
                    <span className="inline-flex w-fit items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-semibold text-navy mb-2">
                      {t(currentBanner.badgeEn, currentBanner.badgeOd)}
                    </span>
                  )}
                  <h2 className="text-xl sm:text-2xl font-extrabold text-navy leading-tight max-w-[75%]">
                    {t(currentBanner.headingEn, currentBanner.headingOd)}
                  </h2>
                  {currentBanner.descriptionEn && (
                    <p className="text-xs sm:text-sm text-ink-muted mt-1 max-w-[70%]">
                      {t(currentBanner.descriptionEn, currentBanner.descriptionOd)}
                    </p>
                  )}
                  {currentBanner.ctaUrl && (
                    <RippleLink
                      href={currentBanner.ctaUrl}
                      className="mt-3 inline-flex w-fit items-center gap-1.5 px-4 py-2 rounded-full bg-navy text-white text-xs font-semibold min-h-[36px]"
                    >
                      <span>{t(currentBanner.ctaLabelEn || "Explore Now", currentBanner.ctaLabelOd)}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </RippleLink>
                  )}
                </div>
              )}
            </div>

            {banners.length > 1 && (
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-white/80 backdrop-blur-sm px-2.5 py-1 rounded-full">
                {banners.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-label={`Slide ${i + 1}`}
                    onClick={() => setSlideIdx(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      i === slideIdx ? "w-5 bg-primary" : "w-1.5 bg-slate-300"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-card overflow-hidden bg-gradient-to-br from-primary-soft via-white to-blue-100 border border-border/60 shadow-soft aspect-video p-5 sm:p-7 flex flex-col justify-center">
            <span className="inline-flex w-fit items-center px-2.5 py-0.5 rounded-full bg-white border border-border text-[11px] font-semibold text-navy mb-2">
              ODISHA LEARNERS
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy leading-tight">
              {t("Your Board Exam.", "ଆପଣଙ୍କ ବୋର୍ଡ ପରୀକ୍ଷା।")}
              <span className="block text-primary">
                {t("Before the Board Exam.", "ବୋର୍ଡ ପରୀକ୍ଷା ପୂର୍ବରୁ।")}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-ink-muted mt-1.5">
              {t("Study Smart. Score High.", "ସ୍ମାର୍ଟ ଅଧ୍ୟୟନ। ଉଚ୍ଚ ସ୍କୋର।")}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <RippleLink
                href="/classes"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-navy text-white text-xs sm:text-sm font-semibold min-h-[44px]"
              >
                <span>{t("Explore Now", "ଏବେ ଦେଖନ୍ତୁ")}</span>
                <ChevronRight className="w-4 h-4" />
              </RippleLink>
            </div>
          </div>
        )}
      </section>

      {/* 2. Two Quick-Link Cards: YouTube and Telegram (NO WhatsApp) */}
      <section className="grid grid-cols-2 gap-3" aria-label="Community Quick Links">
        <a
          href={settings?.youtubeUrl || "https://youtube.com"}
          target="_blank"
          rel="noopener noreferrer"
          className="ripple-host bg-surface rounded-card border border-border/80 shadow-card px-3.5 py-3 flex items-center justify-between hover:border-primary/40 transition-colors min-h-[56px]"
        >
          <span className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <Youtube className="w-5 h-5" />
            </span>
            <span className="font-semibold text-sm text-navy">YouTube</span>
          </span>
          <ChevronRight className="w-4 h-4 text-ink-muted" />
        </a>

        <a
          href={settings?.telegramUrl || "https://t.me"}
          target="_blank"
          rel="noopener noreferrer"
          className="ripple-host bg-surface rounded-card border border-border/80 shadow-card px-3.5 py-3 flex items-center justify-between hover:border-primary/40 transition-colors min-h-[56px]"
        >
          <span className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <Send className="w-4 h-4" />
            </span>
            <span className="font-semibold text-sm text-navy">Telegram</span>
          </span>
          <ChevronRight className="w-4 h-4 text-ink-muted" />
        </a>
      </section>

      {/* 3. Search Bar */}
      <form onSubmit={handleSearch} className="relative">
        <Search className="w-4 h-4 text-ink-muted absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("Search books, notes, or PYQ...", "ବହି, ନୋଟ୍ସ କିମ୍ବା PYQ ଖୋଜନ୍ତୁ...")}
          className="w-full h-12 pl-11 pr-14 rounded-full bg-surface border border-border shadow-card text-sm text-ink placeholder:text-ink-muted"
        />
        <RippleButton
          type="submit"
          aria-label="Search"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 min-h-[36px] rounded-full bg-primary-soft text-primary flex items-center justify-center"
        >
          <ArrowRight className="w-4 h-4" />
        </RippleButton>
      </form>

      {/* 4. Categories Two-Column Card Grid (from DB) */}
      <section className="space-y-3" aria-label="Categories">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-1 h-5 rounded-full bg-primary" />
            <h2 className="text-lg font-bold text-navy">{t("Categories", "ବର୍ଗ")}</h2>
          </div>
          <RippleLink
            href="/classes"
            className="text-xs font-semibold text-primary flex items-center gap-0.5 min-h-[44px] px-1"
          >
            <span>{t("View All", "ସବୁ ଦେଖନ୍ତୁ")}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </RippleLink>
        </div>

        {categories.length === 0 ? (
          <div className="bg-surface rounded-card border border-border p-6 text-center text-sm text-ink-muted">
            {t("No categories published yet.", "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ବର୍ଗ ପ୍ରକାଶିତ ହୋଇନାହିଁ।")}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {categories.map((cat) => (
              <RippleLink
                key={cat.id}
                href={getCategoryHref(cat.slug)}
                className="bg-surface rounded-card border border-border/80 shadow-card p-3 flex items-center justify-between gap-2 hover:border-primary/40 transition-colors min-h-[74px]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CategoryIcon
                    iconKey={cat.iconKey}
                    imageUrl={cat.iconImageUrl}
                    name={t(cat.nameEn, cat.nameOd)}
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-navy text-xs sm:text-sm leading-snug line-clamp-2">
                      {t(cat.nameEn, cat.nameOd)}
                    </div>
                    <div className="text-[11px] text-ink-muted truncate mt-0.5">
                      {t(cat.descriptionEn, cat.descriptionOd)}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-ink-muted shrink-0" />
              </RippleLink>
            ))}
          </div>
        )}
      </section>

      {/* 5. Premium Promotional Banner */}
      <section aria-label="Premium Access">
        <div className="rounded-card bg-gradient-to-r from-amber-50/70 via-white to-blue-50 border border-border/80 shadow-soft p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
              <Trophy className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <span className="inline-block px-2 py-0.5 rounded-full bg-primary-soft text-primary text-[10px] font-semibold mb-1">
                {t("Premium Section", "ପ୍ରିମିୟମ୍ ବିଭାଗ")}
              </span>
              <div className="font-extrabold text-navy text-sm sm:text-base leading-tight">
                {t(
                  settings?.premiumBannerTitleEn || "Practice Sets & Mock Tests",
                  settings?.premiumBannerTitleOd || "ଅଭ୍ୟାସ ସେଟ୍ ଏବଂ ମକ୍ ଟେଷ୍ଟ"
                )}
              </div>
              <div className="text-xs text-ink-muted mt-0.5">
                {t(
                  settings?.premiumBannerSubtitleEn || "Prepare Like a Topper",
                  settings?.premiumBannerSubtitleOd || "ଟପର୍ ଭଳି ପ୍ରସ୍ତୁତି କରନ୍ତୁ"
                )}
              </div>
            </div>
          </div>

          <RippleLink
            href="/premium"
            className="shrink-0 inline-flex items-center gap-1 px-4 py-2.5 rounded-full bg-navy text-white text-xs font-semibold min-h-[44px]"
          >
            <span>{t("Get Access", "ଆକ୍ସେସ୍ ନିଅନ୍ତୁ")}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </RippleLink>
        </div>
      </section>
    </div>
  );
}
