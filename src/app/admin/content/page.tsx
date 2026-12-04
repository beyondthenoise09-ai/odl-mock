"use client";

import React, { useEffect, useState } from "react";
import { Upload, Eye, Trash2 } from "lucide-react";

interface Option {
  id: string;
  nameEn: string;
  classId?: string;
  subjectId?: string;
}

interface ResourceItem {
  id: string;
  categoryId: string;
  titleEn: string;
  titleOd: string;
  type: "text" | "pdf" | "both";
  accessPolicy: string;
  status: string;
  pdf?: { fileName: string; pageCount: number } | null;
}

export default function AdminContentPage() {
  const [categories, setCategories] = useState<Option[]>([]);
  const [classes, setClasses] = useState<Option[]>([]);
  const [subjects, setSubjects] = useState<Option[]>([]);
  const [chapters, setChapters] = useState<Option[]>([]);
  const [resources, setResources] = useState<ResourceItem[]>([]);

  const [mode, setMode] = useState<"pdf" | "text" | "both">("both");
  const [categoryId, setCategoryId] = useState("");
  const [classId, setClassId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [titleOd, setTitleOd] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [language, setLanguage] = useState<"en" | "od" | "both">("both");
  const [accessPolicy, setAccessPolicy] = useState<
    "public_view_download" | "premium_view_only" | "premium_view_download"
  >("public_view_download");
  const [status, setStatus] = useState<"draft" | "published">("published");
  const [bodyHtml, setBodyHtml] = useState("");
  const [pdfMeta, setPdfMeta] = useState<{
    storageKey: string;
    fileName: string;
    sizeBytes: number;
    pageCount: number;
    sha256: string;
  } | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const load = async () => {
    const safeFetch = async (url: string) => {
      try {
        const r = await fetch(url, { cache: "no-store" });
        const text = await r.text();
        return JSON.parse(text);
      } catch {
        return { ok: false, error: { message: `${url} failed` } };
      }
    };

    const [cRes, aRes, rRes] = await Promise.all([
      safeFetch("/api/admin/categories"),
      safeFetch("/api/admin/academics"),
      safeFetch("/api/admin/resources"),
    ]);

    if (cRes?.ok) {
      const list = cRes.data?.categories || [];
      setCategories(list);
      if (!categoryId && list[0]) setCategoryId(list[0].id);
    } else {
      setError(cRes?.error?.message || "Failed to load categories");
    }

    if (aRes?.ok) {
      setClasses(aRes.data?.classes || []);
      setSubjects(aRes.data?.subjects || []);
      setChapters(aRes.data?.chapters || []);
    }

    if (rRes?.ok) {
      setResources(rRes.data?.resources || []);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "pdf");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const j = await res.json();
      if (!j.ok) {
        setError(j.error?.message || "PDF upload failed");
        return;
      }
      setPdfMeta(j.data);
    } finally {
      setUploading(false);
    }
  };

  const insertTag = (tag: string) => {
    setBodyHtml((prev) => `${prev}${prev ? "\n" : ""}${tag}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMsg("");

    const payload = {
      categoryId,
      classId: classId || null,
      subjectId: subjectId || null,
      chapterId: chapterId || null,
      titleEn,
      titleOd: titleOd || titleEn,
      descriptionEn,
      language,
      bodyHtml: mode === "pdf" ? "" : bodyHtml,
      pdf: mode === "text" ? null : pdfMeta,
      accessPolicy,
      status,
    };

    const res = await fetch("/api/admin/resources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const j = await res.json();
    if (!j.ok) {
      setError(j.error?.message || "Failed to save resource");
      return;
    }

    setTitleEn("");
    setTitleOd("");
    setDescriptionEn("");
    setBodyHtml("");
    setPdfMeta(null);
    setMsg("Resource saved successfully.");
    load();
  };

  const updateStatus = async (id: string, nextStatus: "published" | "draft" | "archived") => {
    await fetch(`/api/admin/resources/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    load();
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this resource permanently?")) return;
    await fetch(`/api/admin/resources/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy">Content Publishing (PDF / Rich Text / Both)</h1>

      {error && <div className="p-3 rounded-input bg-red-50 text-danger text-sm">{error}</div>}
      {msg && <div className="p-3 rounded-input bg-green-50 text-success text-sm">{msg}</div>}

      <form onSubmit={handleSubmit} className="bg-surface rounded-card border border-border p-5 space-y-4 shadow-card">
        {/* Content Mode Selector (Option A / B / C) */}
        <div className="flex flex-wrap gap-2">
          {[
            { key: "pdf", label: "Option A: PDF Only" },
            { key: "text", label: "Option B: Text Content Only" },
            { key: "both", label: "Option C: Both Text + PDF" },
          ].map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => setMode(m.key as "pdf" | "text" | "both")}
              className={`px-4 py-2 rounded-full text-xs font-semibold border ${
                mode === m.key
                  ? "bg-primary text-white border-primary"
                  : "bg-background text-ink-muted border-border"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="h-10 px-3 rounded-input border border-border text-sm">
            <option value="">Select Category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.nameEn}</option>)}
          </select>
          <select value={classId} onChange={(e) => setClassId(e.target.value)} className="h-10 px-3 rounded-input border border-border text-sm">
            <option value="">Class (Optional)</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.nameEn}</option>)}
          </select>
          <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="h-10 px-3 rounded-input border border-border text-sm">
            <option value="">Subject (Optional)</option>
            {subjects.filter((s) => !classId || s.classId === classId).map((s) => <option key={s.id} value={s.id}>{s.nameEn}</option>)}
          </select>
          <select value={chapterId} onChange={(e) => setChapterId(e.target.value)} className="h-10 px-3 rounded-input border border-border text-sm">
            <option value="">Chapter (Optional)</option>
            {chapters.filter((ch) => !subjectId || ch.subjectId === subjectId).map((ch) => <option key={ch.id} value={ch.id}>{ch.nameEn}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required value={titleEn} onChange={(e) => setTitleEn(e.target.value)} placeholder="Title (English)" className="h-10 px-3 rounded-input border border-border text-sm" />
          <input value={titleOd} onChange={(e) => setTitleOd(e.target.value)} placeholder="Title (Odia, optional)" className="h-10 px-3 rounded-input border border-border text-sm" />
        </div>

        <input value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} placeholder="Optional description" className="w-full h-10 px-3 rounded-input border border-border text-sm" />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select value={language} onChange={(e) => setLanguage(e.target.value as "en" | "od" | "both")} className="h-10 px-3 rounded-input border border-border text-sm">
            <option value="both">Bilingual (Odia + English)</option>
            <option value="en">English Only</option>
            <option value="od">Odia Only</option>
          </select>
          <select value={accessPolicy} onChange={(e) => setAccessPolicy(e.target.value as "public_view_download" | "premium_view_only" | "premium_view_download")} className="h-10 px-3 rounded-input border border-border text-sm">
            <option value="public_view_download">Public: View &amp; Download</option>
            <option value="premium_view_only">Premium: View Only</option>
            <option value="premium_view_download">Premium: View &amp; Download</option>
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value as "draft" | "published")} className="h-10 px-3 rounded-input border border-border text-sm">
            <option value="published">Publish Now</option>
            <option value="draft">Save as Draft</option>
          </select>
        </div>

        {(mode === "text" || mode === "both") && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button type="button" onClick={() => insertTag("<h2>Heading</h2>")} className="px-2.5 py-1 rounded-lg border border-border text-xs font-semibold">H2</button>
              <button type="button" onClick={() => insertTag("<h3>Subheading</h3>")} className="px-2.5 py-1 rounded-lg border border-border text-xs font-semibold">H3</button>
              <button type="button" onClick={() => insertTag("<p>Paragraph text</p>")} className="px-2.5 py-1 rounded-lg border border-border text-xs font-semibold">Paragraph</button>
              <button type="button" onClick={() => insertTag("<strong>Bold</strong>")} className="px-2.5 py-1 rounded-lg border border-border text-xs font-semibold">Bold</button>
              <button type="button" onClick={() => insertTag("<ul>\n  <li>Item 1</li>\n</ul>")} className="px-2.5 py-1 rounded-lg border border-border text-xs font-semibold">List</button>
              <button type="button" onClick={() => setPreviewOpen(!previewOpen)} className="ml-auto px-3 py-1 rounded-full bg-primary-soft text-primary text-xs font-semibold flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" /> {previewOpen ? "Hide Preview" : "Preview"}
              </button>
            </div>
            <textarea
              rows={6}
              value={bodyHtml}
              onChange={(e) => setBodyHtml(e.target.value)}
              placeholder="Write Odia and/or English rich text content (HTML supported)..."
              className="w-full p-3 rounded-input border border-border text-sm font-mono"
            />
            {previewOpen && (
              <div className="p-4 rounded-input border border-primary/30 bg-background prose-odl text-sm" dangerouslySetInnerHTML={{ __html: bodyHtml }} />
            )}
          </div>
        )}

        {(mode === "pdf" || mode === "both") && (
          <div className="p-4 rounded-input border border-dashed border-primary bg-primary-soft/50 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-navy">PDF Attachment</div>
              <div className="text-xs text-ink-muted">
                {pdfMeta ? `${pdfMeta.fileName} (${pdfMeta.pageCount} pages)` : "Stored privately in S3/R2; watermarked on view."}
              </div>
            </div>
            <label className="px-4 py-2 rounded-full bg-primary text-white text-xs font-semibold cursor-pointer flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? "Uploading..." : "Upload PDF"}</span>
              <input type="file" accept="application/pdf" onChange={handlePdfUpload} className="hidden" />
            </label>
          </div>
        )}

        <button type="submit" className="px-6 h-11 rounded-full bg-navy text-white text-sm font-semibold">
          Save Resource
        </button>
      </form>

      <div className="space-y-2.5">
        {resources.map((r) => (
          <div key={r.id} className="bg-surface rounded-card border border-border p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-bold text-navy text-sm">{r.titleEn}</div>
              <div className="text-xs text-ink-muted">
                Type: {r.type.toUpperCase()} • {r.accessPolicy} • Status: <strong>{r.status}</strong>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {r.status !== "published" && (
                <button type="button" onClick={() => updateStatus(r.id, "published")} className="px-3 py-1 rounded-full bg-green-50 text-success text-xs font-semibold">
                  Publish
                </button>
              )}
              {r.status === "published" && (
                <button type="button" onClick={() => updateStatus(r.id, "draft")} className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
                  Unpublish
                </button>
              )}
              <button type="button" onClick={() => updateStatus(r.id, "archived")} className="px-3 py-1 rounded-full bg-slate-100 text-ink-muted text-xs font-semibold">
                Archive
              </button>
              <button type="button" onClick={() => remove(r.id)} className="p-2 text-danger">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
