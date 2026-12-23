"use client";

import React, { useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import AnalyzerForm from "@/components/AnalyzerForm";
import ResultsSection, { AnalysisResponse } from "@/components/ResultsSection";

const STEPS = [
  {
    num: "01",
    tag: "INPUT SOURCE",
    title: "UPLOAD OR PASTE RESUME",
    desc: "Provide a PDF resume or load a preset profile and select your target Canadian jurisdiction.",
  },
  {
    num: "02",
    tag: "VECTOR ENGINE",
    title: "PGVECTOR SEMANTIC SEARCH",
    desc: "Cosine similarity retrieval matches your experience against 516 official ESDC unit groups.",
  },
  {
    num: "03",
    tag: "GAP AUDIT",
    title: "DUTY & LICENSING REPORT",
    desc: "Line-by-line duty verification, provincial regulator flags, and tailored resume bullet rewrites.",
  },
];

export default function Home() {
  const [province, setProvince] = useState("Alberta");
  const [result, setResult] = useState<AnalysisResponse | null>(null);

  return (
    <main className="min-h-screen bg-[var(--bg)] text-[var(--fg)] transition-colors duration-200 selection:bg-[#D4FF00] selection:text-black">
      <header className="border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur">
        <div className="flex w-full items-center justify-between px-8 py-6 lg:px-16">
          <div className="flex items-center gap-6">
            <span className="font-mono text-sm font-bold tracking-[0.2em] uppercase">
              NOC.MAPPER
            </span>
            <span className="hidden border-l border-[var(--border)] pl-6 font-mono text-xs tracking-widest text-[var(--muted)] md:inline">
              ESDC 2021 • PGVECTOR SEMANTIC ENGINE
            </span>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <a
              href="https://samirkarki675.com.np"
              target="_blank"
              rel="noreferrer"
              className="border border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-mono text-xs tracking-widest uppercase transition hover:border-[#D4FF00]"
            >
              SAMIR.DEV ↗
            </a>
          </div>
        </div>
      </header>

      <div className="w-full px-8 py-16 lg:px-16 lg:py-24">
        <section className="mb-20 border-b border-[var(--border)] pb-16">
          <div className="mb-6 flex items-center gap-4 font-mono text-xs tracking-[0.25em] text-[#D4FF00] uppercase">
            <span className="inline-block h-[1px] w-10 bg-[#D4FF00]" />
            CANADIAN IMMIGRATION & CREDENTIAL INTELLIGENCE
          </div>

          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h1 className="text-5xl font-black leading-[0.95] tracking-tight uppercase sm:text-7xl">
                MAP YOUR RESUME
                <span className="mt-2 block text-[var(--muted)]">
                  TO CANADIAN NOC CODES.
                </span>
              </h1>
            </div>

            <div className="lg:col-span-5 lg:pb-2">
              <p className="text-base leading-relaxed text-[var(--muted)]">
                Benchmark your resume against{" "}
                <span className="font-semibold text-[var(--fg)]">
                  516 official Government of Canada NOC 2021 occupations
                </span>
                . Instantly verify TEER eligibility, provincial licensing rules
                (APEGA, CRNA, CPA), and missing keywords.
              </p>
            </div>
          </div>

          {/* Bordered Portfolio-Style Hover Cards for 01, 02, 03 */}
          <div className="mt-16 grid gap-6 lg:grid-cols-3">
            {STEPS.map((s) => (
              <div
                key={s.num}
                className="group relative border border-[var(--border)] bg-[var(--surface)] p-8 transition-all duration-200 hover:bg-[var(--surface-hover)]"
              >
                {/* Left Accent Bar on Hover (Matches SAMIR.DEV Case Studies) */}
                <span className="absolute top-0 bottom-0 left-0 w-[3px] bg-transparent transition-colors duration-200 group-hover:bg-[#D4FF00]" />

                <div className="flex items-start justify-between">
                  <span className="font-mono text-3xl font-black text-[var(--muted)] transition-colors group-hover:text-[#D4FF00]">
                    {s.num}
                  </span>
                  <span className="font-mono text-[11px] tracking-widest text-[var(--muted)] uppercase">
                    {s.tag}
                  </span>
                </div>

                <h2 className="mt-6 text-lg font-black tracking-tight uppercase">
                  {s.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <AnalyzerForm
          province={province}
          setProvince={setProvince}
          onResult={setResult}
        />

        {result && <ResultsSection result={result} province={province} />}
      </div>
    </main>
  );
}
