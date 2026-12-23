"use client";

import React, { useState } from "react";
import {
  Upload,
  FileText,
  ArrowUpRight,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { AnalysisResponse } from "./ResultsSection";

const SAMPLES: Record<string, string> = {
  "01 / SOFTWARE DEV":
    "Full-Stack Software Engineer with 4 years of experience designing and deploying scalable web applications and RESTful APIs using Python, FastAPI, Node.js, React, and TypeScript. Architected PostgreSQL databases, containerized microservices with Docker on AWS, and led code reviews and CI/CD automation.",
  "02 / CIVIL ENGINEER":
    "Licensed Civil Engineer with 6 years of international experience in structural design, municipal infrastructure, storm-water drainage modeling, and construction site supervision. Proficient in AutoCAD, Civil 3D, cost estimation, and safety compliance inspections for commercial bridges and roadways.",
  "03 / REGISTERED NURSE":
    "Registered Nurse (BSN) with 5 years of acute care and emergency department experience. Skilled in patient triage, IV medication administration, electronic health record (EHR) documentation, post-operative care planning, and supervising clinical nursing teams.",
};

interface Props {
  province: string;
  setProvince: (p: string) => void;
  onResult: (data: AnalysisResponse) => void;
}

export default function AnalyzerForm({
  province,
  setProvince,
  onResult,
}: Props) {
  const [mode, setMode] = useState<"pdf" | "text">("text");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState(SAMPLES["01 / SOFTWARE DEV"]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("target_province", province);
      if (mode === "pdf") {
        if (!file) throw new Error("Select a PDF file first.");
        fd.append("file", file);
      } else {
        if (text.trim().length < 50)
          throw new Error("Enter at least 50 characters.");
        fd.append("resume_text", text);
      }
      const api = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
      const res = await fetch(`${api}/api/analyze`, {
        method: "POST",
        body: fd,
      });
      if (!res.ok)
        throw new Error((await res.json()).detail || "Analysis failed.");
      onResult(await res.json());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unexpected error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="grid gap-12 lg:grid-cols-12">
      <div className="space-y-8 lg:col-span-4">
        <div>
          <label className="mb-3 block font-mono text-xs tracking-widest text-[var(--muted)] uppercase">
            INPUT SOURCE
          </label>
          <div className="grid grid-cols-2 border border-[var(--border)] bg-[var(--surface)]">
            <button
              type="button"
              onClick={() => setMode("text")}
              className={`flex items-center justify-center gap-2 py-3.5 font-mono text-xs uppercase transition ${
                mode === "text"
                  ? "bg-[#D4FF00] font-bold text-black"
                  : "text-[var(--muted)] hover:text-[var(--fg)]"
              }`}
            >
              <FileText className="h-3.5 w-3.5" /> Text
            </button>
            <button
              type="button"
              onClick={() => setMode("pdf")}
              className={`flex items-center justify-center gap-2 border-l border-[var(--border)] py-3.5 font-mono text-xs uppercase transition ${
                mode === "pdf"
                  ? "bg-[#D4FF00] font-bold text-black"
                  : "text-[var(--muted)] hover:text-[var(--fg)]"
              }`}
            >
              <Upload className="h-3.5 w-3.5" /> PDF File
            </button>
          </div>
        </div>

        <div>
          <label className="mb-3 block font-mono text-xs tracking-widest text-[var(--muted)] uppercase">
            TARGET JURISDICTION
          </label>
          <select
            value={province}
            onChange={(e) => setProvince(e.target.value)}
            className="w-full border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 font-mono text-xs text-[var(--fg)] focus:border-[#D4FF00] focus:outline-none"
          >
            <option value="Alberta">ALBERTA (AAIP / APEGA / CRNA)</option>
            <option value="Ontario">ONTARIO (OINP / PEO / CNO)</option>
            <option value="British Columbia">
              BRITISH COLUMBIA (BC PNP / EGBC)
            </option>
            <option value="Federal Express Entry">FEDERAL EXPRESS ENTRY</option>
          </select>
        </div>

        {mode === "text" && (
          <div>
            <label className="mb-3 block font-mono text-xs tracking-widest text-[var(--muted)] uppercase">
              QUICK DEMO PROFILES
            </label>
            <div className="flex flex-col gap-2.5">
              {Object.keys(SAMPLES).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setText(SAMPLES[k])}
                  className="flex items-center justify-between border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-left font-mono text-xs text-[var(--fg)] transition hover:border-[#D4FF00] hover:bg-[var(--surface-hover)]"
                >
                  <span>{k}</span>
                  <span className="text-[var(--muted)]">LOAD →</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col justify-between space-y-6 lg:col-span-8"
      >
        <div>
          <label className="mb-3 block font-mono text-xs tracking-widest text-[var(--muted)] uppercase">
            {mode === "text"
              ? "CANDIDATE RESUME CONTENT"
              : "UPLOAD PDF DOCUMENT"}
          </label>

          {mode === "text" ? (
            <textarea
              rows={9}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your job titles, technical stack, and day-to-day responsibilities..."
              className="w-full border border-[var(--border)] bg-[var(--surface)] p-6 font-mono text-sm leading-relaxed text-[var(--fg)] placeholder-[var(--muted)] focus:border-[#D4FF00] focus:outline-none"
            />
          ) : (
            <label className="flex h-64 cursor-pointer flex-col items-center justify-center border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 transition hover:border-[#D4FF00]">
              <Upload className="mb-3 h-7 w-7 text-[var(--muted)]" />
              <span className="font-mono text-xs tracking-widest uppercase text-[var(--fg)]">
                {file ? file.name : "DROP PDF RESUME HERE OR CLICK TO BROWSE"}
              </span>
              <span className="mt-2 font-mono text-[11px] text-[var(--muted)]">
                PARSED VIA PYMUPDF • MAX 5MB
              </span>
              <input
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-3 border border-red-500/40 bg-red-500/10 p-4 font-mono text-xs text-red-500">
            <AlertTriangle className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-3 bg-[#D4FF00] px-8 py-5 font-mono text-xs font-bold tracking-[0.2em] text-black uppercase transition hover:bg-[#c2eb00] disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> RUNNING VECTOR SEARCH
              & AUDIT...
            </>
          ) : (
            <>
              RUN NOC ALIGNMENT AUDIT <ArrowUpRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </section>
  );
}
