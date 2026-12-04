"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp, ArrowDown, Trash2, Upload } from "lucide-react";

interface BannerItem {
  id: string;
  imageStorageKey: string;
  resolvedImageUrl: string;
  badgeEn: string;
  headingEn: string;
  headingOd: string;
  descriptionEn: string;
  ctaLabelEn: string;
  ctaUrl: string;
  order: number;
  enabled: boolean;
}

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [imageStorageKey, setImageStorageKey] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [badgeEn, setBadgeEn] = useState("BSE Odisha");
  const [headingEn, setHeadingEn] = useState("");
  const [headingOd, setHeadingOd] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [ctaLabelEn, setCtaLabelEn] = useState("Explore Now");
  const [ctaUrl, setCtaUrl] = useState("/classes");
  const [enabled, setEnabled] = useState(true);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    const res = await fetch("/api/admin/banners", { cache: "no-store" });
    const j = await res.json();
    if (j.ok) setBanners(j.data.banners || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "banner");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const j = await res.json();
      if (!j.ok) {
        setError(j.error?.message || "Upload failed");
        return;
      }
      setImageStorageKey(j.data.storageKey);
      setPreviewUrl(j.data.publicUrl);
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        imageStorageKey,
        imageUrl,
        badgeEn,
        headingEn,
        headingOd: headingOd || headingEn,
        descriptionEn,
        ctaLabelEn,
        ctaUrl,
        order: banners.length + 1,
        enabled,
      }),
    });
    const j = await res.json();
    if (!j.ok) {
      setError(j.error?.message || "Failed to create banner");
      return;
    }
    setHeadingEn("");
    setHeadingOd("");
    setDescriptionEn("");
    setImageStorageKey("");
    setImageUrl("");
    setPreviewUrl("");
    load();
  };

  const toggleBanner = async (b: BannerItem) => {
    setError("");
    const res = await fetch(`/api/admin/banners/${b.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: !b.enabled }),
    });
    const j = await res.json();
    if (!j.ok) setError(j.error?.message || "Update failed");
    else load();
  };

  const reorder = async (b: BannerItem, delta: number) => {
    await fetch(`/api/admin/banners/${b.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order: Math.max(0, b.order + delta) }),
    });
    load();
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this banner?")) return;
    await fetch(`/api/admin/banners/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy">Homepage Banners (16:9 Thumbnail • Max 5 Active)</h1>

      {error && <div className="p-3 rounded-input bg-red-50 text-danger text-sm">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleCreate} className="bg-surface rounded-card border border-border p-5 space-y-3 shadow-card">
          <h2 className="font-bold text-navy">Add New Banner</h2>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-navy block">Upload 16:9 Thumbnail Image</label>
            <label className="flex items-center gap-2 px-4 py-2.5 rounded-input border border-dashed border-primary bg-primary-soft text-primary text-xs font-semibold cursor-pointer w-fit">
              <Upload className="w-4 h-4" />
              <span>{uploading ? "Uploading..." : "Choose 16:9 Image"}</span>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                setPreviewUrl(e.target.value);
              }}
              placeholder="Or paste direct 16:9 image URL (optional)"
              className="w-full h-10 px-3 rounded-input border border-border text-xs"
            />
          </div>

          <input
            type="text"
            value={badgeEn}
            onChange={(e) => setBadgeEn(e.target.value)}
            placeholder="Badge (e.g. BSE Odisha 2027)"
            className="w-full h-10 px-3 rounded-input border border-border text-sm"
          />
          <input
            type="text"
            value={headingEn}
            onChange={(e) => setHeadingEn(e.target.value)}
            placeholder="Heading (English, optional)"
            className="w-full h-10 px-3 rounded-input border border-border text-sm"
          />
          <input
            type="text"
            value={headingOd}
            onChange={(e) => setHeadingOd(e.target.value)}
            placeholder="Heading (Odia, optional)"
            className="w-full h-10 px-3 rounded-input border border-border text-sm"
          />
          <input
            type="text"
            value={descriptionEn}
            onChange={(e) => setDescriptionEn(e.target.value)}
            placeholder="Short description (optional)"
            className="w-full h-10 px-3 rounded-input border border-border text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={ctaLabelEn}
              onChange={(e) => setCtaLabelEn(e.target.value)}
              placeholder="CTA Label"
              className="h-10 px-3 rounded-input border border-border text-sm"
            />
            <input
              type="text"
              value={ctaUrl}
              onChange={(e) => setCtaUrl(e.target.value)}
              placeholder="CTA URL (/classes)"
              className="h-10 px-3 rounded-input border border-border text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
            <span>Enabled on Homepage</span>
          </label>
          <button type="submit" className="w-full h-11 rounded-full bg-primary text-white text-sm font-semibold">
            Save Banner
          </button>
        </form>

        {/* Live 16:9 Preview */}
        <div className="bg-surface rounded-card border border-border p-5 space-y-3 shadow-card">
          <h2 className="font-bold text-navy">Live 16:9 Preview</h2>
          <div className="aspect-video w-full rounded-card overflow-hidden bg-gradient-to-br from-blue-50 to-sky-100 relative border border-border">
            {previewUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={previewUrl} alt="Banner Preview" className="w-full h-full object-cover" />
            )}
            {(headingEn || descriptionEn) && (
              <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/70 to-transparent p-5 flex flex-col justify-center">
                {badgeEn && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-navy text-[11px] font-semibold w-fit mb-2">
                    {badgeEn}
                  </span>
                )}
                <div className="text-xl font-extrabold text-navy">{headingEn}</div>
                <div className="text-xs text-ink-muted mt-1">{descriptionEn}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {banners.map((b) => (
          <div key={b.id} className="bg-surface rounded-card border border-border p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-28 aspect-video rounded-lg bg-slate-100 overflow-hidden shrink-0">
                {b.resolvedImageUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={b.resolvedImageUrl} alt={b.headingEn} className="w-full h-full object-cover" />
                )}
              </div>
              <div>
                <div className="font-bold text-navy text-sm">{b.headingEn || "(Image-only 16:9 Banner)"}</div>
                <div className="text-xs text-ink-muted">Order: {b.order} • {b.ctaUrl}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => reorder(b, -1)} className="p-2 rounded-lg border border-border">
                <ArrowUp className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => reorder(b, 1)} className="p-2 rounded-lg border border-border">
                <ArrowDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => toggleBanner(b)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                  b.enabled ? "bg-green-50 text-success" : "bg-slate-100 text-ink-muted"
                }`}
              >
                {b.enabled ? "Enabled" : "Disabled"}
              </button>
              <button type="button" onClick={() => remove(b.id)} className="p-2 text-danger">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
