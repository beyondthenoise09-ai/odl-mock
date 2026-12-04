"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Image as ImageIcon,
  Grid,
  GraduationCap,
  FileText,
  FileUp,
  ClipboardCheck,
  Users,
  ScrollText,
  Settings,
  Menu,
  X,
  ArrowLeft,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading) {
    return <div className="p-8 text-center text-ink-muted">Loading admin workspace...</div>;
  }

  const isStaff = user && ["editor", "admin", "superadmin"].includes(user.role);
  const isAdmin = user && ["admin", "superadmin"].includes(user.role);

  if (!isStaff) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-surface rounded-card border border-border p-6 text-center space-y-4 shadow-soft">
          <h1 className="text-xl font-bold text-navy">Admin Access Required</h1>
          <p className="text-sm text-ink-muted">
            Please sign in with an editor or admin account to access the ODL MOCK Admin Panel.
          </p>
          <div className="flex justify-center gap-3">
            <Link href="/" className="px-5 py-2.5 rounded-full border border-border text-sm font-semibold">
              Home
            </Link>
            <Link href="/login" className="px-5 py-2.5 rounded-full bg-primary text-white text-sm font-semibold">
              Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const links = [
    { href: "/admin", label: "Overview", icon: LayoutDashboard, adminOnly: false },
    { href: "/admin/banners", label: "Banners (16:9)", icon: ImageIcon, adminOnly: false },
    { href: "/admin/categories", label: "Categories", icon: Grid, adminOnly: false },
    { href: "/admin/academics", label: "Academics", icon: GraduationCap, adminOnly: false },
    { href: "/admin/content", label: "Content (Text/PDF)", icon: FileText, adminOnly: false },
    { href: "/admin/pdfs", label: "PDF Manager", icon: FileUp, adminOnly: false },
    { href: "/admin/quizzes", label: "Quizzes & MCQs", icon: ClipboardCheck, adminOnly: false },
    { href: "/admin/students", label: "Students", icon: Users, adminOnly: true },
    { href: "/admin/logs", label: "Activity Logs", icon: ScrollText, adminOnly: true },
    { href: "/admin/settings", label: "Settings", icon: Settings, adminOnly: true },
  ].filter((l) => !l.adminOnly || isAdmin);

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-navy text-white">
      <div className="p-5 border-b border-white/10 flex items-center justify-between">
        <div>
          <div className="font-extrabold text-lg">ODL MOCK</div>
          <div className="text-[11px] text-blue-200 uppercase tracking-wider">{user.role} Panel</div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-2 text-white/80"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {links.map((item) => {
          const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium min-h-[44px] transition-colors ${
                active ? "bg-primary text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <Link
          href="/"
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm text-blue-200 hover:bg-white/10 min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Website</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      <aside className="hidden lg:block lg:w-64 lg:fixed lg:inset-y-0 z-30">
        <SidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 h-full shadow-2xl">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen w-full">
        <header className="sticky top-0 z-20 bg-surface border-b border-border px-4 h-14 flex items-center justify-between lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg border border-border text-navy"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-navy text-sm">ODL MOCK Admin</span>
          <Link href="/" className="text-xs font-semibold text-primary">
            Site
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
