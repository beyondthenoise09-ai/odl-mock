"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Lock, ZoomIn, ZoomOut, FileText } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { RippleButton } from "@/components/Ripple";

interface ResourceDetail {
  id: string;
  titleEn: string;
  titleOd: string;
  descriptionEn: string;
  descriptionOd: string;
  type: string;
  bodyHtml: string;
  hasPdf: boolean;
  pdfMeta: { fileName: string; sizeBytes: number; pageCount: number } | null;
  canView: boolean;
  canDownload: boolean;
  accessReason: string | null;
}

export default function ReadResourcePage({ params }: { params: { resourceId: string } }) {
  const { t } = useLanguage();
  const [resource, setResource] = useState<ResourceDetail | null>(null);
  const [viewUrl, setViewUrl] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/resources/${params.resourceId}`, { cache: "no-store" })
      .then((r) => r.json())
      .then(async (j) => {
        if (!j.ok) {
          setError(j.error?.message || "Resource not found");
          return;
        }
        const resDoc: ResourceDetail = j.data.resource;
        setResource(resDoc);
        if (resDoc.canView && resDoc.hasPdf) {
          const vRes = await fetch(`/api/resources/${params.resourceId}/view-url`, {
            cache: "no-store",
          });
          const vJson = await vRes.json();
          if (vJson.ok) setViewUrl(vJson.data.viewUrl);
        }
      })
      .catch(() => setError("Failed to load resource"))
      .finally(() => setLoading(false));
  }, [params.resourceId]);

  const handleDownload = async () => {
    const res = await fetch(`/api/resources/${params.resourceId}/download-url`, {
      cache: "no-store",
    });
    const json = await res.json();
    if (json.ok && json.data?.downloadUrl) {
      window.open(json.data.downloadUrl, "_blank", "noopener,noreferrer");
    } else {
      alert(json.error?.message || "Download not permitted");
    }
  };

  if (loading) return <div className="h-72 rounded-card bg-slate-200 animate-pulse" />;
  if (error || !resource) {
    return (
      <div className="bg-surface rounded-card border border-border p-6 text-center text-danger">
        {error || "Resource not found"}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="bg-surface rounded-card border border-border shadow-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-navy">{t(resource.titleEn, resource.titleOd)}</h1>
          {resource.descriptionEn && (
            <p className="text-xs text-ink-muted mt-1">{t(resource.descriptionEn, resource.descriptionOd)}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {resource.canView && resource.hasPdf && (
            <>
              <RippleButton
                type="button"
                onClick={() => setZoom((z) => Math.max(70, z - 15))}
                className="w-10 h-10 min-h-[40px] rounded-full border border-border flex items-center justify-center"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-4 h-4" />
              </RippleButton>
              <span className="text-xs font-semibold text-navy w-11 text-center">{zoom}%</span>
              <RippleButton
                type="button"
                onClick={() => setZoom((z) => Math.min(180, z + 15))}
                className="w-10 h-10 min-h-[40px] rounded-full border border-border flex items-center justify-center"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-4 h-4" />
              </RippleButton>
            </>
          )}

          {resource.canDownload && resource.hasPdf && (
            <RippleButton
              type="button"
              onClick={handleDownload}
              className="px-4 py-2 rounded-full bg-primary text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>{t("Download PDF", "PDF ଡାଉନଲୋଡ୍")}</span>
            </RippleButton>
          )}
        </div>
      </div>

      {!resource.canView ? (
        <div className="bg-surface rounded-card border border-warning/40 p-8 text-center space-y-4 shadow-soft">
          <Lock className="w-10 h-10 text-warning mx-auto" />
          <h2 className="text-lg font-bold text-navy">{t("Premium Content", "ପ୍ରିମିୟମ୍ ବିଷୟବସ୍ତୁ")}</h2>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            {resource.accessReason || t("Upgrade to Premium or login to view this resource.", "ଏହା ଦେଖିବା ପାଇଁ ଲଗଇନ୍ କିମ୍ବା ପ୍ରିମିୟମ୍ ନିଅନ୍ତୁ।")}
          </p>
          <div className="flex justify-center gap-3">
            <Link href="/login" className="px-5 py-2.5 rounded-full border border-primary text-primary text-sm font-semibold">
              {t("Login", "ଲଗଇନ୍")}
            </Link>
            <Link href="/premium" className="px-5 py-2.5 rounded-full bg-navy text-white text-sm font-semibold">
              {t("Get Premium", "ପ୍ରିମିୟମ୍ ନିଅନ୍ତୁ")}
            </Link>
          </div>
        </div>
      ) : (
        <>
          {resource.bodyHtml && resource.bodyHtml.trim().length > 0 && (
            <article className="bg-surface rounded-card border border-border shadow-card p-6 prose-odl text-sm sm:text-base">
              <div dangerouslySetInnerHTML={{ __html: resource.bodyHtml }} />
            </article>
          )}

          {resource.hasPdf && viewUrl && (
            <div className="bg-surface rounded-card border border-border shadow-card overflow-hidden">
              <div className="px-4 py-2.5 bg-background border-b border-border flex items-center justify-between text-xs text-ink-muted">
                <span className="flex items-center gap-1.5 font-medium text-navy">
                  <FileText className="w-4 h-4 text-primary" />
                  {resource.pdfMeta?.fileName || "Document.pdf"}
                </span>
                <span>{resource.pdfMeta?.pageCount || 1} pages</span>
              </div>
              <div className="w-full overflow-auto bg-slate-100" style={{ height: "75vh" }}>
                <iframe
                  src={`${viewUrl}#toolbar=${resource.canDownload ? 1 : 0}`}
                  title={resource.titleEn}
                  style={{
                    width: `${zoom}%`,
                    height: "100%",
                    minWidth: "100%",
                    border: "none",
                  }}
                />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
