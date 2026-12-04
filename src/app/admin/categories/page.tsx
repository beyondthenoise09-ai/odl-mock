"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp, ArrowDown, Trash2 } from "lucide-react";

interface CatItem {
  id: string;
  slug: string;
  nameEn: string;
  nameOd: string;
  descriptionEn: string;
  iconKey: string;
  order: number;
  enabled: boolean;
  showOnHome: boolean;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CatItem[]>([]);
  const [slug, setSlug] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [nameOd, setNameOd] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [iconKey, setIconKey] = useState("book-open");
  const [error, setError] = useState("");

  const load = async () => {
    const res = await fetch("/api/admin/categories", { cache: "no-store" });
    const j = await res.json();
    if (j.ok) setCategories(j.data.categories || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: slug.toLowerCase().replace(/\s+/g, "-"),
        nameEn,
        nameOd: nameOd || nameEn,
        descriptionEn,
        descriptionOd: descriptionEn,
        iconKey,
        order: categories.length + 1,
        enabled: true,
        showOnHome: true,
      }),
    });
    const j = await res.json();
    if (!j.ok) {
      setError(j.error?.message || "Failed to add category");
      return;
    }
    setSlug("");
    setNameEn("");
    setNameOd("");
    setDescriptionEn("");
    load();
  };

  const patch = async (id: string, body: Record<string, unknown>) => {
    await fetch(`/api/admin/categories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    load();
  };

  const remove = async (id: string) => {
    if (!window.confirm("Archive or delete this category?")) return;
    await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy">Categories</h1>
      {error && <div className="p-3 rounded-input bg-red-50 text-danger text-sm">{error}</div>}

      <form onSubmit={handleCreate} className="bg-surface rounded-card border border-border p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 shadow-card">
        <input
          type="text"
          required
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="slug (e.g. revision-notes)"
          className="h-10 px-3 rounded-input border border-border text-sm"
        />
        <input
          type="text"
          required
          value={nameEn}
          onChange={(e) => setNameEn(e.target.value)}
          placeholder="Name (English)"
          className="h-10 px-3 rounded-input border border-border text-sm"
        />
        <input
          type="text"
          value={nameOd}
          onChange={(e) => setNameOd(e.target.value)}
          placeholder="Name (Odia)"
          className="h-10 px-3 rounded-input border border-border text-sm"
        />
        <input
          type="text"
          value={descriptionEn}
          onChange={(e) => setDescriptionEn(e.target.value)}
          placeholder="Subtitle (e.g. Class 1 - 12)"
          className="h-10 px-3 rounded-input border border-border text-sm"
        />
        <select
          value={iconKey}
          onChange={(e) => setIconKey(e.target.value)}
          className="h-10 px-3 rounded-input border border-border text-sm"
        >
          <option value="book-open">Book Open</option>
          <option value="library">Library</option>
          <option value="monitor-check">Monitor Check</option>
          <option value="list-checks">List Checks</option>
          <option value="file-text">File Text</option>
          <option value="landmark">Landmark</option>
          <option value="compass">Compass</option>
          <option value="award">Award</option>
        </select>
        <button type="submit" className="h-10 rounded-full bg-primary text-white text-sm font-semibold">
          Add Category
        </button>
      </form>

      <div className="space-y-2.5">
        {categories.map((c) => (
          <div key={c.id} className="bg-surface rounded-card border border-border p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-bold text-navy text-sm">
                {c.nameEn} <span className="text-ink-muted font-normal">({c.nameOd})</span>
              </div>
              <div className="text-xs text-ink-muted">/{c.slug} • Order {c.order}</div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => patch(c.id, { order: Math.max(1, c.order - 1) })} className="p-2 rounded-lg border border-border">
                <ArrowUp className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => patch(c.id, { order: c.order + 1 })} className="p-2 rounded-lg border border-border">
                <ArrowDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => patch(c.id, { showOnHome: !c.showOnHome })}
                className={`px-3 py-1 rounded-full text-xs font-semibold ${c.showOnHome ? "bg-blue-50 text-primary" : "bg-slate-100 text-ink-muted"}`}
              >
                {c.showOnHome ? "On Home" : "Hidden on Home"}
              </button>
              <button
                type="button"
                onClick={() => patch(c.id, { enabled: !c.enabled })}
                className={`px-3 py-1 rounded-full text-xs font-semibold ${c.enabled ? "bg-green-50 text-success" : "bg-slate-100 text-ink-muted"}`}
              >
                {c.enabled ? "Enabled" : "Disabled"}
              </button>
              <button type="button" onClick={() => remove(c.id)} className="p-2 text-danger">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
