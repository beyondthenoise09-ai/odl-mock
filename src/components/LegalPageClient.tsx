"use client";

import React, { useEffect, useState } from "react";

export function LegalPageClient({
  title,
  field,
}: {
  title: string;
  field: "aboutHtml" | "privacyHtml" | "termsHtml" | "contact";
}) {
  const [settings, setSettings] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    fetch("/api/public/settings")
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) setSettings(j.data.settings);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-2xl mx-auto bg-surface rounded-card border border-border shadow-soft p-6 space-y-4">
      <h1 className="text-2xl font-extrabold text-navy">{title}</h1>
      {!settings ? (
        <div className="h-24 bg-slate-100 rounded-input animate-pulse" />
      ) : field === "contact" ? (
        <div className="space-y-3 text-sm text-ink">
          <p>
            Presented by <strong>{settings.presentedBy || "ODISHA LEARNERS"}</strong>
          </p>
          <p>
            Email:{" "}
            <a href={`mailto:${settings.contactEmail}`} className="text-primary font-semibold underline">
              {settings.contactEmail}
            </a>
          </p>
        </div>
      ) : (
        <div
          className="prose-odl text-sm text-ink"
          dangerouslySetInnerHTML={{ __html: settings[field] || "<p>Content coming soon.</p>" }}
        />
      )}
    </div>
  );
}
