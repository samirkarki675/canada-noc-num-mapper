"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

export interface DutyAnalysis {
  duty: string;
  matched: boolean;
  evidence: string;
}

export interface NocMatchReport {
  noc_code: string;
  teer_level: string;
  title: string;
  match_percentage: number;
  express_entry_eligible: boolean;
  alberta_regulatory_summary: string;
  duty_breakdown: DutyAnalysis[];
  missing_keywords: string[];
  suggested_bullet_rewrites: string[];
}

export interface AnalysisResponse {
  extracted_candidate_summary: string;
  top_matches: NocMatchReport[];
}

interface Props {
  result: AnalysisResponse;
  province: string;
}

export default function ResultsSection({ result, province }: Props) {
  const [copiedIdx, setCopiedIdx] = useState<string | null>(null);

  const copyBullet = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(id);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <section className="mt-20">
      <div className="mb-6 flex items-center gap-4 font-mono text-xs tracking-[0.25em] text-[var(--muted)] uppercase">
        <span className="inline-block h-[1px] w-10 bg-[#D4FF00]" />
        AUDIT OUTPUT // TOP 3 MATCHED CLASSIFICATIONS
      </div>

      <div className="mb-10 border border-[var(--border)] border-l-[3px] border-l-[#D4FF00] bg-[var(--surface)] p-6">
        <div className="font-mono text-xs tracking-widest text-[var(--muted)] uppercase">
          EXTRACTED PROFILE SUMMARY
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[var(--fg)]">
          {result.extracted_candidate_summary}
        </p>
      </div>

      <div className="divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
        {result.top_matches.map((match, idx) => (
          <div
            key={match.noc_code}
            className="group relative transition hover:bg-[var(--surface-hover)]"
          >
            <span className="absolute top-0 bottom-0 left-0 w-[3px] bg-transparent transition-colors group-hover:bg-[#D4FF00]" />

            <div className="grid gap-6 p-8 md:grid-cols-12 md:items-center">
              <div className="md:col-span-2">
                <span className="font-mono text-4xl font-black text-[var(--muted)] transition group-hover:text-[#D4FF00]">
                  0{idx + 1}
                </span>
              </div>

              <div className="md:col-span-7">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase">
                  <span className="font-bold text-[var(--fg)]">
                    NOC {match.noc_code}
                  </span>
                  <span className="text-[var(--muted)]">•</span>
                  <span className="text-[var(--muted)]">
                    TEER {match.teer_level}
                  </span>
                  {match.express_entry_eligible && (
                    <>
                      <span className="text-[var(--muted)]">•</span>
                      <span className="bg-[#D4FF00] px-2 py-0.5 font-bold text-black">
                        EXPRESS ENTRY ELIGIBLE
                      </span>
                    </>
                  )}
                </div>
                <h3 className="mt-2 text-2xl font-black tracking-tight uppercase text-[var(--fg)]">
                  {match.title}
                </h3>
                <p className="mt-2 font-mono text-xs leading-relaxed text-[var(--muted)]">
                  <span className="font-semibold text-[var(--fg)]">
                    {province} Licensing:
                  </span>{" "}
                  {match.alberta_regulatory_summary}
                </p>
              </div>

              <div className="md:col-span-3 md:text-right">
                <div className="text-4xl font-black tracking-tight text-[var(--fg)]">
                  {match.match_percentage}%
                </div>
                <div className="mt-1 font-mono text-[11px] tracking-widest text-[var(--muted)] uppercase">
                  DUTY ALIGNMENT SCORE
                </div>
              </div>
            </div>

            <div className="border-t border-[var(--border)] bg-[var(--bg)] p-8">
              <div className="grid gap-10 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <h4 className="mb-4 font-mono text-xs tracking-widest text-[var(--muted)] uppercase">
                    ESDC OFFICIAL MAIN DUTIES AUDIT
                  </h4>
                  <div className="space-y-3">
                    {match.duty_breakdown.map((item, dIdx) => (
                      <div
                        key={dIdx}
                        className="flex items-start gap-3 border border-[var(--border)] bg-[var(--surface)] p-4"
                      >
                        <span
                          className={`mt-0.5 font-mono text-xs font-bold ${
                            item.matched ? "text-emerald-500" : "text-red-500"
                          }`}
                        >
                          {item.matched ? "[PASS]" : "[GAP] "}
                        </span>
                        <div className="text-xs leading-relaxed">
                          <p className="font-medium text-[var(--fg)]">
                            {item.duty}
                          </p>
                          <p className="mt-1 font-mono text-[11px] text-[var(--muted)]">
                            {item.evidence}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-8 lg:col-span-5">
                  <div>
                    <h4 className="mb-4 font-mono text-xs tracking-widest text-[var(--muted)] uppercase">
                      MISSING NOC KEYWORDS
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {match.missing_keywords.map((kw, kIdx) => (
                        <span
                          key={kIdx}
                          className="border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--fg)]"
                        >
                          + {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-4 font-mono text-xs tracking-widest text-[var(--muted)] uppercase">
                      CANADIAN RESUME BULLET REWRITES
                    </h4>
                    <div className="space-y-3">
                      {match.suggested_bullet_rewrites.map((bullet, bIdx) => {
                        const bulletId = `${match.noc_code}-${bIdx}`;
                        return (
                          <div
                            key={bIdx}
                            className="flex items-start justify-between gap-3 border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs leading-relaxed text-[var(--fg)]"
                          >
                            <span>{bullet}</span>
                            <button
                              type="button"
                              onClick={() => copyBullet(bullet, bulletId)}
                              className="shrink-0 text-[var(--muted)] transition hover:text-[var(--fg)]"
                              title="Copy bullet"
                            >
                              {copiedIdx === bulletId ? (
                                <Check className="h-4 w-4 text-emerald-500" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
