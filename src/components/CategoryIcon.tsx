import React from "react";
import {
  BookOpen,
  Library,
  MonitorCheck,
  ListChecks,
  FileText,
  Landmark,
  Compass,
  Award,
  Sparkles,
} from "lucide-react";

const ICON_STYLES: Record<string, { bg: string; fg: string }> = {
  "book-open": { bg: "bg-sky-50", fg: "text-blue-600" },
  library: { bg: "bg-amber-50", fg: "text-amber-500" },
  "monitor-check": { bg: "bg-blue-50", fg: "text-blue-600" },
  "list-checks": { bg: "bg-rose-50", fg: "text-rose-500" },
  "file-text": { bg: "bg-emerald-50", fg: "text-emerald-600" },
  landmark: { bg: "bg-indigo-50", fg: "text-navy" },
  compass: { bg: "bg-teal-50", fg: "text-teal-600" },
  award: { bg: "bg-purple-50", fg: "text-purple-600" },
};

export function CategoryIcon({
  iconKey,
  imageUrl,
  name,
}: {
  iconKey: string;
  imageUrl?: string | null;
  name: string;
}) {
  const style = ICON_STYLES[iconKey] || { bg: "bg-blue-50", fg: "text-primary" };

  if (imageUrl) {
    return (
      <div className={`w-11 h-11 rounded-full ${style.bg} flex items-center justify-center shrink-0 overflow-hidden`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl} alt={name} className="w-7 h-7 object-contain" />
      </div>
    );
  }

  const Icon =
    iconKey === "book-open"
      ? BookOpen
      : iconKey === "library"
        ? Library
        : iconKey === "monitor-check"
          ? MonitorCheck
          : iconKey === "list-checks"
            ? ListChecks
            : iconKey === "file-text"
              ? FileText
              : iconKey === "landmark"
                ? Landmark
                : iconKey === "compass"
                  ? Compass
                  : iconKey === "award"
                    ? Award
                    : Sparkles;

  return (
    <div className={`w-11 h-11 rounded-full ${style.bg} ${style.fg} flex items-center justify-center shrink-0`}>
      <Icon className="w-5 h-5" />
    </div>
  );
}
