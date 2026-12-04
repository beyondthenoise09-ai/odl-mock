"use client";

import React, { useEffect, useState } from "react";

interface LogEntry {
  id: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  ip: string;
  createdAt: string;
}

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);

  useEffect(() => {
    fetch("/api/admin/activity-logs", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) setLogs(j.data.logs || []);
      });
  }, []);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-navy">Activity Logs</h1>
      <div className="bg-surface rounded-card border border-border divide-y divide-border">
        {logs.map((l) => (
          <div key={l.id} className="p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <span className="font-bold text-navy">{l.action}</span>{" "}
              <span className="text-ink-muted">({l.targetType}: {l.targetId}) • {l.actorRole}</span>
            </div>
            <div className="text-ink-muted">
              {l.ip} • {new Date(l.createdAt).toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
