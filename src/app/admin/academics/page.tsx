"use client";

import React, { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

interface AcademicData {
  classes: Array<{ id: string; sessionYear: string; nameEn: string; nameOd: string; order: number; status: string }>;
  subjects: Array<{ id: string; classId: string; nameEn: string; nameOd: string; order: number; status: string }>;
  chapters: Array<{ id: string; classId: string; subjectId: string; nameEn: string; nameOd: string; order: number; status: string }>;
}

export default function AdminAcademicsPage() {
  const [data, setData] = useState<AcademicData>({ classes: [], subjects: [], chapters: [] });
  const [classNameEn, setClassNameEn] = useState("");
  const [classNameOd, setClassNameOd] = useState("");
  const [sessionYear, setSessionYear] = useState("2026-27");

  const [subClassId, setSubClassId] = useState("");
  const [subNameEn, setSubNameEn] = useState("");
  const [subNameOd, setSubNameOd] = useState("");

  const [chSubId, setChSubId] = useState("");
  const [chNameEn, setChNameEn] = useState("");
  const [chNameOd, setChNameOd] = useState("");

  const load = async () => {
    const res = await fetch("/api/admin/academics", { cache: "no-store" });
    const j = await res.json();
    if (j.ok) setData(j.data);
  };

  useEffect(() => {
    load();
  }, []);

  const addClass = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/academics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "class",
        sessionYear,
        nameEn: classNameEn,
        nameOd: classNameOd || classNameEn,
        order: data.classes.length + 1,
      }),
    });
    setClassNameEn("");
    setClassNameOd("");
    load();
  };

  const addSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/academics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "subject",
        classId: subClassId,
        nameEn: subNameEn,
        nameOd: subNameOd || subNameEn,
        order: data.subjects.length + 1,
      }),
    });
    setSubNameEn("");
    setSubNameOd("");
    load();
  };

  const addChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    const sub = data.subjects.find((s) => s.id === chSubId);
    if (!sub) return;
    await fetch("/api/admin/academics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "chapter",
        classId: sub.classId,
        subjectId: sub.id,
        nameEn: chNameEn,
        nameOd: chNameOd || chNameEn,
        order: data.chapters.length + 1,
      }),
    });
    setChNameEn("");
    setChNameOd("");
    load();
  };

  const remove = async (entity: string, id: string) => {
    if (!window.confirm(`Delete this ${entity}?`)) return;
    await fetch(`/api/admin/academics/${id}?entity=${entity}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy">Academics (Classes, Subjects, Chapters)</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <form onSubmit={addClass} className="bg-surface rounded-card border border-border p-4 space-y-2.5 shadow-card">
          <h2 className="font-bold text-navy text-sm">Add Class</h2>
          <input value={sessionYear} onChange={(e) => setSessionYear(e.target.value)} placeholder="Session (2026-27)" className="w-full h-10 px-3 rounded-input border border-border text-sm" />
          <input required value={classNameEn} onChange={(e) => setClassNameEn(e.target.value)} placeholder="Class Name (En)" className="w-full h-10 px-3 rounded-input border border-border text-sm" />
          <input value={classNameOd} onChange={(e) => setClassNameOd(e.target.value)} placeholder="Class Name (Odia)" className="w-full h-10 px-3 rounded-input border border-border text-sm" />
          <button type="submit" className="w-full h-10 rounded-full bg-primary text-white text-sm font-semibold">Add Class</button>
        </form>

        <form onSubmit={addSubject} className="bg-surface rounded-card border border-border p-4 space-y-2.5 shadow-card">
          <h2 className="font-bold text-navy text-sm">Add Subject</h2>
          <select required value={subClassId} onChange={(e) => setSubClassId(e.target.value)} className="w-full h-10 px-3 rounded-input border border-border text-sm">
            <option value="">Select Class</option>
            {data.classes.map((c) => <option key={c.id} value={c.id}>{c.nameEn}</option>)}
          </select>
          <input required value={subNameEn} onChange={(e) => setSubNameEn(e.target.value)} placeholder="Subject Name (En)" className="w-full h-10 px-3 rounded-input border border-border text-sm" />
          <input value={subNameOd} onChange={(e) => setSubNameOd(e.target.value)} placeholder="Subject Name (Odia)" className="w-full h-10 px-3 rounded-input border border-border text-sm" />
          <button type="submit" className="w-full h-10 rounded-full bg-primary text-white text-sm font-semibold">Add Subject</button>
        </form>

        <form onSubmit={addChapter} className="bg-surface rounded-card border border-border p-4 space-y-2.5 shadow-card">
          <h2 className="font-bold text-navy text-sm">Add Chapter</h2>
          <select required value={chSubId} onChange={(e) => setChSubId(e.target.value)} className="w-full h-10 px-3 rounded-input border border-border text-sm">
            <option value="">Select Subject</option>
            {data.subjects.map((s) => <option key={s.id} value={s.id}>{s.nameEn}</option>)}
          </select>
          <input required value={chNameEn} onChange={(e) => setChNameEn(e.target.value)} placeholder="Chapter Name (En)" className="w-full h-10 px-3 rounded-input border border-border text-sm" />
          <input value={chNameOd} onChange={(e) => setChNameOd(e.target.value)} placeholder="Chapter Name (Odia)" className="w-full h-10 px-3 rounded-input border border-border text-sm" />
          <button type="submit" className="w-full h-10 rounded-full bg-primary text-white text-sm font-semibold">Add Chapter</button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface rounded-card border border-border p-4 space-y-2">
          <h3 className="font-bold text-navy text-sm">Classes ({data.classes.length})</h3>
          {data.classes.map((c) => (
            <div key={c.id} className="flex items-center justify-between text-sm py-1.5 border-b border-border/50">
              <span>{c.nameEn} ({c.sessionYear})</span>
              <button type="button" onClick={() => remove("class", c.id)} className="text-danger"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
        <div className="bg-surface rounded-card border border-border p-4 space-y-2">
          <h3 className="font-bold text-navy text-sm">Subjects ({data.subjects.length})</h3>
          {data.subjects.map((s) => (
            <div key={s.id} className="flex items-center justify-between text-sm py-1.5 border-b border-border/50">
              <span>{s.nameEn}</span>
              <button type="button" onClick={() => remove("subject", s.id)} className="text-danger"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
        <div className="bg-surface rounded-card border border-border p-4 space-y-2">
          <h3 className="font-bold text-navy text-sm">Chapters ({data.chapters.length})</h3>
          {data.chapters.map((ch) => (
            <div key={ch.id} className="flex items-center justify-between text-sm py-1.5 border-b border-border/50">
              <span>{ch.nameEn}</span>
              <button type="button" onClick={() => remove("chapter", ch.id)} className="text-danger"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
