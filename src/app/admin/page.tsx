"use client";

import React, { useEffect, useState } from "react";

interface OverviewData {
  counts: {
    totalStudents: number;
    activeStudents: number;
    totalCategories: number;
    publishedResources: number;
    totalQuizzes: number;
    totalAttempts: number;
  };
  recentActivity: Array<{
    id: string;
    actorRole: string;
    action: string;
    targetType: string;
    targetId: string;
    createdAt: string;
  }>;
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);

  useEffect(() => {
    fetch("/api/admin/overview", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) setData(j.data);
      });
  }, []);

  if (!data) {
    return <div className="h-48 rounded-card bg-slate-200 animate-pulse" />;
  }

  const cards = [
    { label: "Total Students", value: data.counts.totalStudents },
    { label: "Active Students", value: data.counts.activeStudents },
    { label: "Categories", value: data.counts.totalCategories },
    { label: "Published Resources", value: data.counts.publishedResources },
    { label: "Quizzes", value: data.counts.totalQuizzes },
    { label: "Quiz Attempts", value: data.counts.totalAttempts },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy">Admin Overview</h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-surface rounded-card border border-border p-4 shadow-card">
            <div className="text-2xl font-extrabold text-navy">{c.value}</div>
            <div className="text-xs text-ink-muted mt-1">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-surface rounded-card border border-border p-5 shadow-card space-y-3">
        <h2 className="font-bold text-navy">Recent Activity</h2>
        {data.recentActivity.length === 0 ? (
          <p className="text-sm text-ink-muted">No activity logged yet.</p>
        ) : (
          <div className="divide-y divide-border text-sm">
            {data.recentActivity.map((l) => (
              <div key={l.id} className="py-2.5 flex items-center justify-between gap-3">
                <div>
                  <span className="font-semibold text-navy">{l.action}</span>{" "}
                  <span className="text-ink-muted text-xs">
                    ({l.targetType} • {l.actorRole})
                  </span>
                </div>
                <span className="text-xs text-ink-muted">
                  {new Date(l.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
