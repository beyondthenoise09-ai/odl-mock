"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface QuizItem {
  id: string;
  titleEn: string;
  access: string;
  status: string;
  version: number;
  totalMarks: number;
}

export default function AdminQuizzesPage() {
  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
  const [titleEn, setTitleEn] = useState("");
  const [titleOd, setTitleOd] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("30");
  const [totalMarks, setTotalMarks] = useState("10");
  const [access, setAccess] = useState<"public" | "premium">("public");
  const [negEnabled, setNegEnabled] = useState(false);
  const [perWrong, setPerWrong] = useState("0.25");

  const load = async () => {
    const res = await fetch("/api/admin/quizzes", { cache: "no-store" });
    const j = await res.json();
    if (j.ok) setQuizzes(j.data.quizzes || []);
  };

  useEffect(() => {
    load();
  }, []);

  const createQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/quizzes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        titleEn,
        titleOd: titleOd || titleEn,
        access,
        durationSeconds: Number(durationMinutes) > 0 ? Number(durationMinutes) * 60 : null,
        totalMarks: Number(totalMarks) || 10,
        negativeMarking: {
          enabled: negEnabled,
          perWrong: Number(perWrong) || 0.25,
        },
        status: "draft",
      }),
    });
    setTitleEn("");
    setTitleOd("");
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy">Quizzes &amp; Mock Tests</h1>

      <form onSubmit={createQuiz} className="bg-surface rounded-card border border-border p-5 space-y-3 shadow-card">
        <h2 className="font-bold text-navy text-sm">Create New Quiz</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required value={titleEn} onChange={(e) => setTitleEn(e.target.value)} placeholder="Quiz Title (English)" className="h-10 px-3 rounded-input border border-border text-sm" />
          <input value={titleOd} onChange={(e) => setTitleOd(e.target.value)} placeholder="Quiz Title (Odia)" className="h-10 px-3 rounded-input border border-border text-sm" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <input type="number" value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} placeholder="Minutes" className="h-10 px-3 rounded-input border border-border text-sm" />
          <input type="number" value={totalMarks} onChange={(e) => setTotalMarks(e.target.value)} placeholder="Total Marks" className="h-10 px-3 rounded-input border border-border text-sm" />
          <select value={access} onChange={(e) => setAccess(e.target.value as "public" | "premium")} className="h-10 px-3 rounded-input border border-border text-sm">
            <option value="public">Public</option>
            <option value="premium">Premium</option>
          </select>
          <div className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={negEnabled} onChange={(e) => setNegEnabled(e.target.checked)} />
            <span>Neg: -{perWrong}</span>
            {negEnabled && (
              <input type="number" step="0.25" value={perWrong} onChange={(e) => setPerWrong(e.target.value)} className="w-16 h-8 px-2 rounded border border-border" />
            )}
          </div>
        </div>
        <button type="submit" className="px-6 h-10 rounded-full bg-primary text-white text-sm font-semibold">Create Quiz</button>
      </form>

      <div className="space-y-2.5">
        {quizzes.map((q) => (
          <Link key={q.id} href={`/admin/quizzes/${q.id}`} className="block bg-surface rounded-card border border-border p-4 hover:border-primary/40">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-bold text-navy text-sm">{q.titleEn}</div>
                <div className="text-xs text-ink-muted">v{q.version} • {q.totalMarks} Marks • {q.access} • {q.status}</div>
              </div>
              <span className="text-xs font-semibold text-primary">Manage Questions →</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
