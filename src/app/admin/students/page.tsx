"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface StudentRow {
  id: string;
  name: string;
  email: string;
  status: string;
  isPremium: boolean;
  createdAt: string;
}

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [q, setQ] = useState("");

  const load = async (query = "") => {
    const res = await fetch(`/api/admin/students?q=${encodeURIComponent(query)}`, { cache: "no-store" });
    const j = await res.json();
    if (j.ok) setStudents(j.data.students || []);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-navy">Students</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(q);
          }}
          className="flex gap-2"
        >
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name or email..."
            className="h-10 px-3 rounded-input border border-border text-sm bg-surface"
          />
          <button type="submit" className="px-4 h-10 rounded-full bg-primary text-white text-xs font-semibold">
            Search
          </button>
        </form>
      </div>

      <div className="space-y-2.5">
        {students.map((s) => (
          <Link
            key={s.id}
            href={`/admin/students/${s.id}`}
            className="bg-surface rounded-card border border-border p-4 flex items-center justify-between gap-3 hover:border-primary/40"
          >
            <div>
              <div className="font-bold text-navy text-sm">{s.name}</div>
              <div className="text-xs text-ink-muted">{s.email} • Status: {s.status}</div>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                s.isPremium ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-ink-muted"
              }`}
            >
              {s.isPremium ? "Premium" : "Free"}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
