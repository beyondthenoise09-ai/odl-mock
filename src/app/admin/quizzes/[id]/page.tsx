"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FileDown, Trash2 } from "lucide-react";

interface QuestionItem {
  id: string;
  order: number;
  textEn: string;
  textOd: string;
  options: Array<{ labelEn: string; labelOd: string }>;
  correctIndex: number;
  marks: number;
}

interface QuizDetail {
  id: string;
  titleEn: string;
  status: string;
  version: number;
  showExplanations: boolean;
}

export default function AdminQuizDetailPage({ params }: { params: { id: string } }) {
  const [quiz, setQuiz] = useState<QuizDetail | null>(null);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [textEn, setTextEn] = useState("");
  const [textOd, setTextOd] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correctIndex, setCorrectIndex] = useState(0);
  const [marks, setMarks] = useState("1");
  const [explanationEn, setExplanationEn] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/quizzes/${params.id}`, { cache: "no-store" });
    const j = await res.json();
    if (j.ok) {
      setQuiz(j.data.quiz);
      setQuestions(j.data.questions || []);
    }
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  const addQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const options = [optA, optB, optC, optD]
      .filter((x) => x.trim().length > 0)
      .map((labelEn) => ({ labelEn, labelOd: labelEn }));

    await fetch(`/api/admin/quizzes/${params.id}/questions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        textEn,
        textOd: textOd || textEn,
        options,
        correctIndex,
        marks: Number(marks) || 1,
        explanationEn,
      }),
    });
    setTextEn("");
    setTextOd("");
    setOptA("");
    setOptB("");
    setOptC("");
    setOptD("");
    setExplanationEn("");
    load();
  };

  const setStatus = async (status: "published" | "draft" | "archived") => {
    await fetch(`/api/admin/quizzes/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  };

  const deleteQ = async (qid: string) => {
    await fetch(`/api/admin/quizzes/${params.id}/questions/${qid}`, { method: "DELETE" });
    load();
  };

  const downloadPaper = async (answerKey: boolean) => {
    const res = await fetch(`/api/admin/quizzes/${params.id}/question-paper?answerKey=${answerKey}`, {
      method: "POST",
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `question-paper${answerKey ? "-answer-key" : ""}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!quiz) return <div className="h-48 rounded-card bg-slate-200 animate-pulse" />;

  return (
    <div className="space-y-6">
      <div className="bg-surface rounded-card border border-border p-5 flex flex-wrap items-center justify-between gap-3 shadow-card">
        <div>
          <h1 className="text-xl font-extrabold text-navy">{quiz.titleEn}</h1>
          <div className="text-xs text-ink-muted">Version {quiz.version} • Status: <strong>{quiz.status}</strong></div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => downloadPaper(false)} className="px-3.5 py-2 rounded-full border border-border text-xs font-semibold flex items-center gap-1.5">
            <FileDown className="w-3.5 h-3.5" /> A4 Paper
          </button>
          <button type="button" onClick={() => downloadPaper(true)} className="px-3.5 py-2 rounded-full border border-primary text-primary text-xs font-semibold flex items-center gap-1.5">
            <FileDown className="w-3.5 h-3.5" /> A4 + Answer Key
          </button>
          {quiz.status !== "published" ? (
            <button type="button" onClick={() => setStatus("published")} className="px-4 py-2 rounded-full bg-success text-white text-xs font-semibold">
              Publish Quiz
            </button>
          ) : (
            <button type="button" onClick={() => setStatus("draft")} className="px-4 py-2 rounded-full bg-warning text-white text-xs font-semibold">
              Unpublish
            </button>
          )}
        </div>
      </div>

      <form onSubmit={addQuestion} className="bg-surface rounded-card border border-border p-5 space-y-3 shadow-card">
        <h2 className="font-bold text-navy text-sm">Add Question (v{quiz.version})</h2>
        <textarea required rows={2} value={textEn} onChange={(e) => setTextEn(e.target.value)} placeholder="Question Text (English)" className="w-full p-3 rounded-input border border-border text-sm" />
        <textarea rows={2} value={textOd} onChange={(e) => setTextOd(e.target.value)} placeholder="Question Text (Odia, optional)" className="w-full p-3 rounded-input border border-border text-sm" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input required value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A (required)" className="h-10 px-3 rounded-input border border-border text-sm" />
          <input required value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B (required)" className="h-10 px-3 rounded-input border border-border text-sm" />
          <input value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C (optional)" className="h-10 px-3 rounded-input border border-border text-sm" />
          <input value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D (optional)" className="h-10 px-3 rounded-input border border-border text-sm" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <select value={correctIndex} onChange={(e) => setCorrectIndex(Number(e.target.value))} className="h-10 px-3 rounded-input border border-border text-sm">
            <option value={0}>Correct: A</option>
            <option value={1}>Correct: B</option>
            <option value={2}>Correct: C</option>
            <option value={3}>Correct: D</option>
          </select>
          <input type="number" step="0.5" value={marks} onChange={(e) => setMarks(e.target.value)} placeholder="Marks" className="h-10 px-3 rounded-input border border-border text-sm" />
          <input value={explanationEn} onChange={(e) => setExplanationEn(e.target.value)} placeholder="Explanation (optional)" className="h-10 px-3 rounded-input border border-border text-sm" />
        </div>
        <button type="submit" className="px-6 h-10 rounded-full bg-primary text-white text-sm font-semibold">Add Question</button>
      </form>

      <div className="space-y-2.5">
        {questions.map((q) => (
          <div key={q.id} className="bg-surface rounded-card border border-border p-4 flex items-start justify-between gap-3">
            <div className="text-sm">
              <div className="font-bold text-navy">Q{q.order}. {q.textEn} ({q.marks}m)</div>
              <div className="text-xs text-ink-muted mt-1">
                Correct: Option {String.fromCharCode(65 + q.correctIndex)}
              </div>
            </div>
            <button type="button" onClick={() => deleteQ(q.id)} className="p-2 text-danger">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
