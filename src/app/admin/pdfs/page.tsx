"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface PdfResource {
  id: string;
  titleEn: string;
  accessPolicy: string;
  status: string;
  pdf?: { fileName: string; sizeBytes: number; pageCount: number } | null;
}

export default function AdminPdfsPage() {
  const [items, setItems] = useState<PdfResource[]>([]);

  const load = async () => {
    const res = await fetch("/api/admin/resources", { cache: "no-store" });
    const j = await res.json();
    if (j.ok) {
      setItems((j.data.resources || []).filter((r: PdfResource) => Boolean(r.pdf)));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const changePolicy = async (id: string, accessPolicy: string) => {
    await fetch(`/api/admin/resources/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessPolicy }),
    });
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-navy">PDF Manager</h1>
        <Link href="/admin/content" className="px-4 py-2 rounded-full bg-primary text-white text-xs font-semibold">
          Upload New PDF
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="bg-surface rounded-card border border-border p-6 text-sm text-ink-muted">No PDFs uploaded yet.</div>
      ) : (
        <div className="space-y-2.5">
          {items.map((r) => (
            <div key={r.id} className="bg-surface rounded-card border border-border p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold text-navy text-sm">{r.titleEn}</div>
                <div className="text-xs text-ink-muted">
                  {r.pdf?.fileName} • {r.pdf?.pageCount} pages • {Math.round((r.pdf?.sizeBytes || 0) / 1024)} KB
                </div>
              </div>
              <select
                value={r.accessPolicy}
                onChange={(e) => changePolicy(r.id, e.target.value)}
                className="h-9 px-3 rounded-input border border-border text-xs font-semibold"
              >
                <option value="public_view_download">Public: View &amp; Download</option>
                <option value="premium_view_only">Premium: View Only</option>
                <option value="premium_view_download">Premium: View &amp; Download</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
