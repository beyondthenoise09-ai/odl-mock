"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Search,
  GraduationCap,
  ClipboardCheck,
  User,
  Menu,
  X,
  BookOpen,
  Library,
  FileText,
  Landmark,
  Crown,
  ShieldCheck,
  LogIn,
  LogOut,
  Globe,
  Info,
  Phone,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import { useLanguage } from "./LanguageProvider";
import { RippleButton, RippleLink } from "./Ripple";

export function BrandLogo() {
  return (
    <svg width="36" height="36" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="#EFF6FF" />
      <path d="M20 8L6 14.5L20 21L34 14.5L20 8Z" fill="#101D3A" />
      <path d="M11 18V24.5C11 26.5 15 29 20 29C25 29 29 26.5 29 24.5V18L20 22.2L11 18Z" fill="#2563EB" />
      <path d="M32 15.5V24" stroke="#101D3A" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isPremium, logout } = useAuth();
  const { lang, toggleLang, t } = useLanguage();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerQuery, setDrawerQuery] = useState("");

  // Admin panel has its own dedicated shell
  if (pathname.startsWith("/admin")) {
    return <>{children}</>;
  }

  const isStaff = user && ["editor", "admin", "superadmin"].includes(user.role);

  const navLinks = [
    { href: "/", label: t("Home", "ମୁଖ୍ୟ ପୃଷ୍ଠା"), icon: Home },
    { href: "/classes", label: t("Classes", "ଶ୍ରେଣୀ"), icon: GraduationCap },
    { href: "/syllabus", label: t("Syllabus", "ପାଠ୍ୟକ୍ରମ"), icon: BookOpen },
    { href: "/books", label: t("Books", "ବହି"), icon: Library },
    { href: "/mock-tests", label: t("Mock Test", "ମକ୍ ଟେଷ୍ଟ"), icon: ClipboardCheck },
    { href: "/sample-papers", label: t("Sample Paper", "ନମୁନା ପ୍ରଶ୍ନପତ୍ର"), icon: FileText },
    { href: "/pyq-bank", label: t("PYQ Bank", "ପୂର୍ବ ବର୍ଷ ପ୍ରଶ୍ନ"), icon: Landmark },
    { href: "/premium", label: t("Premium Access", "ପ୍ରିମିୟମ୍"), icon: Crown },
  ];

  const handleDrawerSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!drawerQuery.trim()) return;
    setDrawerOpen(false);
    router.push(`/search?q=${encodeURIComponent(drawerQuery.trim())}`);
  };

  return (
    <div className="min-h-screen bg-background text-ink flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-surface border-r border-border z-30">
        <div className="p-5 border-b border-border flex items-center gap-3">
          <BrandLogo />
          <div>
            <div className="font-bold text-navy text-lg leading-tight">ODL MOCK</div>
            <div className="text-[11px] text-ink-muted">ODISHA LEARNERS</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navLinks.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <RippleLink
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px] ${
                  active
                    ? "bg-primary-soft text-primary font-semibold"
                    : "text-ink-muted hover:bg-slate-50 hover:text-navy"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </RippleLink>
            );
          })}

          {isStaff && (
            <RippleLink
              href="/admin"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-navy bg-amber-50 hover:bg-amber-100 mt-3 min-h-[44px]"
            >
              <ShieldCheck className="w-4 h-4 shrink-0 text-amber-600" />
              <span>{t("Admin Panel", "ଆଡମିନ୍ ପ୍ୟାନେଲ୍")}</span>
            </RippleLink>
          )}
        </nav>

        <div className="p-3 border-t border-border space-y-2">
          <RippleButton
            type="button"
            onClick={toggleLang}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl border border-border text-sm font-medium text-navy hover:bg-slate-50"
          >
            <span className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-primary" />
              {lang === "en" ? "Language: English" : "ଭାଷା: ଓଡ଼ିଆ"}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-primary-soft text-primary font-semibold">
              {lang === "en" ? "ଓଡ଼ିଆ" : "EN"}
            </span>
          </RippleButton>

          {user ? (
            <RippleLink
              href="/dashboard"
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-navy text-white text-sm font-medium min-h-[44px]"
            >
              <span className="truncate">{user.name}</span>
              {isPremium && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-warning text-navy font-bold">
                  PRO
                </span>
              )}
            </RippleLink>
          ) : (
            <RippleLink
              href="/login"
              className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-full bg-primary text-white text-sm font-semibold min-h-[44px]"
            >
              <LogIn className="w-4 h-4" />
              <span>{t("Student Login", "ଲଗଇନ୍")}</span>
            </RippleLink>
          )}
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen w-full">
        {/* Top Mobile/Tablet Header matching Reference Screenshot */}
        <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-sm border-b border-border/70 lg:hidden">
          <div className="max-w-xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5 min-h-[44px]">
              <BrandLogo />
              <div>
                <div className="font-extrabold text-navy text-lg leading-none tracking-tight">
                  ODL MOCK
                </div>
                <div className="text-[11px] text-ink-muted mt-0.5">
                  {t("Learn • Practice • Succeed", "ଶିଖନ୍ତୁ • ଅଭ୍ୟାସ କରନ୍ତୁ • ସଫଳ ହୁଅନ୍ତୁ")}
                </div>
              </div>
            </Link>

            <div className="flex items-center gap-2">
              <RippleLink
                href="/search"
                aria-label="Search"
                className="w-11 h-11 rounded-full border border-border bg-surface flex items-center justify-center text-navy shadow-card"
              >
                <Search className="w-5 h-5" />
              </RippleLink>
              <RippleButton
                type="button"
                aria-label="Open menu"
                onClick={() => setDrawerOpen(true)}
                className="w-11 h-11 rounded-full border border-border bg-surface flex items-center justify-center text-navy shadow-card"
              >
                <Menu className="w-5 h-5" />
              </RippleButton>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 w-full max-w-4xl mx-auto px-4 pt-4 pb-28 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Animated Navigation Drawer */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 ${
          drawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          className="absolute inset-0 bg-navy/40 backdrop-blur-[2px]"
          onClick={() => setDrawerOpen(false)}
        />
        <div
          className={`absolute top-0 right-0 bottom-0 w-80 max-w-[85vw] bg-surface shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
            drawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <BrandLogo />
              <div>
                <div className="font-bold text-navy">ODL MOCK</div>
                <div className="text-[11px] text-ink-muted">ODISHA LEARNERS</div>
              </div>
            </div>
            <RippleButton
              type="button"
              aria-label="Close menu"
              onClick={() => setDrawerOpen(false)}
              className="w-11 h-11 rounded-full flex items-center justify-center text-ink-muted hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </RippleButton>
          </div>

          <div className="p-4 border-b border-border space-y-3">
            <form onSubmit={handleDrawerSearch} className="relative">
              <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={drawerQuery}
                onChange={(e) => setDrawerQuery(e.target.value)}
                placeholder={t("Search books, notes, or PYQ...", "ବହି, ନୋଟ୍ସ କିମ୍ବା PYQ ଖୋଜନ୍ତୁ...")}
                className="w-full h-11 pl-10 pr-3 rounded-input border border-border bg-background text-sm"
              />
            </form>

            <RippleButton
              type="button"
              onClick={toggleLang}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-input border border-border text-sm font-medium text-navy"
            >
              <span className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-primary" />
                {lang === "en" ? "Switch to ଓଡ଼ିଆ" : "Switch to English"}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-primary-soft text-primary font-semibold">
                {lang === "en" ? "ଓଡ଼ିଆ" : "EN"}
              </span>
            </RippleButton>
          </div>

          <nav className="flex-1 overflow-y-auto p-3 space-y-1">
            {navLinks.map((item) => {
              const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <RippleLink
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium min-h-[44px] ${
                    active
                      ? "bg-primary-soft text-primary font-semibold"
                      : "text-ink-muted hover:bg-slate-50 hover:text-navy"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </RippleLink>
              );
            })}

            <div className="pt-3 mt-3 border-t border-border space-y-1">
              <RippleLink
                href="/about"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-ink-muted hover:bg-slate-50 min-h-[44px]"
              >
                <Info className="w-4 h-4" />
                <span>{t("About", "ଆମ ବିଷୟରେ")}</span>
              </RippleLink>
              <RippleLink
                href="/contact"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-ink-muted hover:bg-slate-50 min-h-[44px]"
              >
                <Phone className="w-4 h-4" />
                <span>{t("Contact", "ଯୋଗାଯୋଗ")}</span>
              </RippleLink>
              {isStaff && (
                <RippleLink
                  href="/admin"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-navy bg-amber-50 min-h-[44px]"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-600" />
                  <span>{t("Admin Dashboard", "ଆଡମିନ୍ ଡ୍ୟାସବୋର୍ଡ")}</span>
                </RippleLink>
              )}
            </div>
          </nav>

          <div className="p-4 border-t border-border">
            {user ? (
              <div className="space-y-2">
                <RippleLink
                  href="/dashboard"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center justify-between px-4 py-2.5 rounded-full bg-navy text-white text-sm font-semibold min-h-[44px]"
                >
                  <span>{user.name}</span>
                  <span className="text-xs opacity-80">{isPremium ? "Premium" : "Student"}</span>
                </RippleLink>
                <RippleButton
                  type="button"
                  onClick={async () => {
                    await logout();
                    setDrawerOpen(false);
                    router.push("/");
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-border text-sm text-danger font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{t("Logout", "ଲଗଆଉଟ୍")}</span>
                </RippleButton>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <RippleLink
                  href="/login"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center justify-center px-4 py-2.5 rounded-full border border-primary text-primary text-sm font-semibold min-h-[44px]"
                >
                  {t("Login", "ଲଗଇନ୍")}
                </RippleLink>
                <RippleLink
                  href="/register"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center justify-center px-4 py-2.5 rounded-full bg-primary text-white text-sm font-semibold min-h-[44px]"
                >
                  {t("Register", "ପଞ୍ଜୀକରଣ")}
                </RippleLink>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Capsule Bottom Navigation (Mobile First) */}
      <nav
        aria-label="Bottom Navigation"
        className="fixed bottom-3 left-3 right-3 z-40 lg:hidden safe-bottom pointer-events-none"
      >
        <div className="max-w-md mx-auto bg-surface/95 backdrop-blur-md border border-border/80 rounded-full shadow-capsule px-2 py-1.5 flex items-center justify-around pointer-events-auto">
          {[
            { href: "/", label: t("Home", "ହୋମ୍"), icon: Home },
            { href: "/search", label: t("Search", "ଖୋଜ"), icon: Search },
            { href: "/classes", label: t("Classes", "ଶ୍ରେଣୀ"), icon: GraduationCap },
            { href: "/mock-tests", label: t("Tests", "ଟେଷ୍ଟ"), icon: ClipboardCheck },
            { href: user ? "/profile" : "/login", label: t("Profile", "ପ୍ରୋଫାଇଲ୍"), icon: User },
          ].map((tab) => {
            const active =
              pathname === tab.href || (tab.href !== "/" && pathname.startsWith(tab.href));
            const Icon = tab.icon;
            return (
              <RippleLink
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-full min-w-[56px] min-h-[44px] transition-colors ${
                  active ? "bg-primary-soft text-primary" : "text-ink-muted hover:text-navy"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-medium mt-0.5">{tab.label}</span>
              </RippleLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
