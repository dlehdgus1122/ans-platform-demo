"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  questions,
  scoreAnswers,
  DISCLAIMER,
  type Answers,
  type PathwayResult,
} from "@/lib/visa";

const fitStyles: Record<PathwayResult["fit"], string> = {
  High: "bg-brand-50 text-brand-700 ring-brand-200",
  Medium: "bg-cyan-50 text-cyan-700 ring-cyan-200",
  Low: "bg-gray-50 text-gray-500 ring-gray-200",
};

export default function VisaCheckPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [results, setResults] = useState<PathwayResult[] | null>(null);

  const q = questions[step];
  const progress = results ? 100 : Math.round((step / questions.length) * 100);

  function select(value: string) {
    const next = { ...answers, [q.id]: value };
    setAnswers(next);
    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      const scored = scoreAnswers(next);
      setResults(scored);
      // persist for booking form attachment + lead capture
      const payload = {
        answers: next,
        results: scored.map((r) => ({ code: r.code, name: r.name, fit: r.fit })),
        at: new Date().toISOString(),
      };
      try {
        sessionStorage.setItem("ans_visa_result", JSON.stringify(payload));
      } catch {}
      fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "visa-check", payload }),
      }).catch(() => {});
    }
  }

  function back() {
    if (results) {
      setResults(null);
      return;
    }
    if (step > 0) setStep(step - 1);
  }

  function restart() {
    setStep(0);
    setAnswers({});
    setResults(null);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      {/* progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs font-medium text-gray-400">
          <span>
            {results ? "Your result" : `Question ${step + 1} of ${questions.length}`}
          </span>
          <span>{progress}%</span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-gray-100">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-brand-500 to-teal-accent transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {!results ? (
        <div>
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">{q.title}</h1>
          {q.subtitle && <p className="mt-2 text-sm text-gray-500">{q.subtitle}</p>}

          <div className="mt-7 grid gap-3">
            {q.options.map((opt) => (
              <button
                key={opt.value}
                onClick={() => select(opt.value)}
                className={`rounded-xl border px-5 py-4 text-left text-sm font-medium transition ${
                  answers[q.id] === opt.value
                    ? "border-brand-500 bg-brand-50 text-brand-800"
                    : "border-gray-200 bg-white text-ink hover:border-brand-400 hover:bg-brand-50/40"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="mt-8">
            {step > 0 && (
              <button
                onClick={back}
                className="text-sm font-medium text-gray-400 transition hover:text-ink"
              >
                ← Back
              </button>
            )}
          </div>
        </div>
      ) : (
        <div>
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">
            Your possible visa pathways
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Based on your answers, these routes look most promising.
          </p>

          <div className="mt-7 space-y-4">
            {results.length === 0 && (
              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-6 text-sm text-gray-600">
                We couldn&rsquo;t identify a clear pathway from your answers alone — but that
                doesn&rsquo;t mean there isn&rsquo;t one. A specialist can review your full
                situation in a free consultation.
              </div>
            )}
            {results.map((r, i) => (
              <div
                key={r.id}
                className={`rounded-2xl border bg-white p-6 shadow-sm ${
                  i === 0 ? "border-brand-300 ring-1 ring-brand-200" : "border-gray-100"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-xl font-bold text-ink">{r.code}</h2>
                    <p className="text-sm font-semibold text-brand-600">{r.name}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${fitStyles[r.fit]}`}
                  >
                    {r.fit} fit
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-gray-600">{r.summary}</p>
                <p className="mt-3 text-xs font-medium text-gray-400">⏱ {r.timeline}</p>
                <ul className="mt-3 grid gap-1.5 text-xs text-gray-500 sm:grid-cols-2">
                  {r.requirements.map((req) => (
                    <li key={req} className="flex items-start gap-1.5">
                      <span className="mt-0.5 text-brand-500">✓</span>
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* disclaimer + conversion CTA — always shown */}
          <div className="mt-6 rounded-2xl bg-amber-50 p-5 text-sm leading-relaxed text-amber-900 ring-1 ring-amber-100">
            <strong>Please note:</strong> {DISCLAIMER}
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/booking"
              onClick={() => router.prefetch?.("/booking")}
              className="flex-1 rounded-full bg-brand-600 px-6 py-3.5 text-center text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700"
            >
              Book a Free Expert Consultation →
            </Link>
            <button
              onClick={restart}
              className="rounded-full border border-gray-300 px-6 py-3.5 text-sm font-semibold text-ink transition hover:border-brand-500"
            >
              Start over
            </button>
          </div>
          <p className="mt-3 text-center text-xs text-gray-400">
            Your result will be attached to your booking automatically.
          </p>
        </div>
      )}
    </div>
  );
}
