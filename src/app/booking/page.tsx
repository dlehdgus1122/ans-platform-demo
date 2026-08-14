"use client";

import { useEffect, useMemo, useState } from "react";
import { BUSINESS_TZ } from "@/lib/slots";

interface DaySlots {
  dateKey: string;
  slots: string[];
}

interface VisaResultPayload {
  results?: { code: string; name: string; fit: string }[];
}

type Stage = "loading" | "pick" | "form" | "done" | "error";

function useNow(intervalMs = 30_000) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

export default function BookingPage() {
  const [stage, setStage] = useState<Stage>("loading");
  const [days, setDays] = useState<DaySlots[]>([]);
  const [booked, setBooked] = useState<Set<string>>(new Set());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [visaResult, setVisaResult] = useState<VisaResultPayload | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [meetLink, setMeetLink] = useState<string | null>(null);

  const now = useNow();
  const localTz = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    []
  );

  async function loadSlots(preserveSelection = false) {
    try {
      const res = await fetch("/api/bookings");
      if (!res.ok) throw new Error();
      const data: { days: DaySlots[]; booked: string[] } = await res.json();
      setDays(data.days);
      setBooked(new Set(data.booked));
      if (!preserveSelection) {
        setSelectedDay((d) => d ?? data.days[0]?.dateKey ?? null);
      }
      setStage((s) => (s === "loading" || s === "error" ? "pick" : s));
    } catch {
      setStage("error");
    }
  }

  useEffect(() => {
    loadSlots();
    try {
      const raw = sessionStorage.getItem("ans_visa_result");
      if (raw) setVisaResult(JSON.parse(raw));
    } catch {}
    // arriving from an employer card pre-fills the consultation topic
    const employer = new URLSearchParams(window.location.search).get("employer");
    if (employer) setTopic(`Enquiry about ${employer}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dayFmt = useMemo(
    () =>
      new Intl.DateTimeFormat("en-AU", {
        timeZone: BUSINESS_TZ,
        weekday: "short",
        day: "numeric",
        month: "short",
      }),
    []
  );
  const localTimeFmt = useMemo(
    () => new Intl.DateTimeFormat("en-AU", { hour: "numeric", minute: "2-digit" }),
    []
  );
  // used to detect when a slot falls on a different calendar date locally
  // than in Sydney (e.g. Americas visitors see Tuesday evening for a Sydney
  // Wednesday-morning slot)
  const localDateKeyFmt = useMemo(
    () =>
      new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" }),
    []
  );
  const localTimeWithDayFmt = useMemo(
    () =>
      new Intl.DateTimeFormat("en-AU", {
        weekday: "short",
        hour: "numeric",
        minute: "2-digit",
      }),
    []
  );
  const sydneyTimeFmt = useMemo(
    () =>
      new Intl.DateTimeFormat("en-AU", {
        timeZone: BUSINESS_TZ,
        hour: "numeric",
        minute: "2-digit",
      }),
    []
  );
  const fullFmt = useMemo(
    () =>
      new Intl.DateTimeFormat("en-AU", {
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "numeric",
        minute: "2-digit",
      }),
    []
  );
  const clockLocalFmt = useMemo(
    () =>
      new Intl.DateTimeFormat("en-AU", {
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
    []
  );
  const clockSydneyFmt = useMemo(
    () =>
      new Intl.DateTimeFormat("en-AU", {
        timeZone: BUSINESS_TZ,
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
    []
  );

  const currentDay = days.find((d) => d.dateKey === selectedDay);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSlot) return;
    if (!consent) {
      setFormError("Please agree to the privacy notice to continue.");
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotStart: selectedSlot,
          name,
          email,
          phone,
          topic,
          visaResult,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error ?? "Something went wrong. Please try again.");
        if (res.status === 409) {
          // slot got taken meanwhile — refresh availability and go back to picker
          await loadSlots(true);
          setSelectedSlot(null);
          setStage("pick");
        }
        return;
      }
      setMeetLink(data.meetLink ?? null);
      setStage("done");
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      {/* ── Intro hero ── */}
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-brand-700">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M23 7l-7 5 7 5V7z" />
            <rect x="1" y="5" width="15" height="14" rx="2" />
          </svg>
          Free 30-minute video call
        </span>
        <h1 className="mt-5 text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          Book a free consultation
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-gray-500">
          Pick a time that suits you — the calendar shows availability in{" "}
          <strong className="text-ink">your local time</strong>, and you&rsquo;ll receive a
          Google Meet link as soon as your booking is confirmed.
        </p>
      </div>

      {/* ── Timezone cards ── */}
      <div className="mx-auto mt-8 grid max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
          </span>
          <div className="text-left">
            <p className="text-xs text-gray-400">Your time ({localTz})</p>
            <p className="text-base font-bold text-ink">
              {now ? clockLocalFmt.format(now) : "—"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
          </span>
          <div className="text-left">
            <p className="text-xs text-gray-400">Sydney time (AEST/AEDT)</p>
            <p className="text-base font-bold text-ink">
              {now ? clockSydneyFmt.format(now) : "—"}
            </p>
          </div>
        </div>
      </div>

      {/* ── Booking section ── */}
      <div className="mx-auto mt-8 max-w-4xl rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        {visaResult?.results && visaResult.results.length > 0 && stage !== "done" && (
          <div className="mb-6 rounded-xl bg-brand-50 p-4 text-sm text-brand-800 ring-1 ring-brand-100">
            <strong>Your visa check result will be attached:</strong>{" "}
            {visaResult.results.map((r) => `${r.code} (${r.fit})`).join(" · ")}
          </div>
        )}

        {stage === "loading" && (
          <div className="animate-pulse py-10 text-center text-sm text-gray-400">
            Loading available times…
          </div>
        )}

        {stage === "error" && (
          <div className="rounded-xl bg-red-50 p-5 text-sm text-red-700">
            Could not load the calendar.{" "}
            <button className="font-semibold underline" onClick={() => loadSlots()}>
              Try again
            </button>
          </div>
        )}

        {stage === "pick" && (
          <div className="grid gap-8 md:grid-cols-[280px_1fr]">
            {/* day list */}
            <div>
              <h2 className="mb-3 text-sm font-semibold text-ink">1. Pick a day</h2>
              <div className="grid max-h-96 gap-2 overflow-y-auto pr-1">
                {days.map((d) => {
                  const free = d.slots.filter((s) => !booked.has(s)).length;
                  const active = d.dateKey === selectedDay;
                  return (
                    <button
                      key={d.dateKey}
                      onClick={() => {
                        setSelectedDay(d.dateKey);
                        setSelectedSlot(null);
                      }}
                      disabled={free === 0}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm transition ${
                        active
                          ? "border-brand-500 bg-brand-50 font-semibold text-brand-800"
                          : free === 0
                            ? "cursor-not-allowed border-gray-100 bg-gray-50 text-gray-300"
                            : "border-gray-200 bg-white hover:border-brand-400"
                      }`}
                    >
                      <span>{dayFmt.format(new Date(d.slots[0]))}</span>
                      <span className={`text-xs ${active ? "text-brand-600" : "text-gray-400"}`}>
                        {free === 0 ? "Fully booked" : `${free} slots`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* slot grid */}
            <div>
              <h2 className="mb-3 text-sm font-semibold text-ink">
                2. Pick a time <span className="font-normal text-gray-400">(your local time)</span>
              </h2>
              {currentDay ? (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {currentDay.slots.map((slot) => {
                    const isBooked = booked.has(slot);
                    const active = slot === selectedSlot;
                    const slotDate = new Date(slot);
                    const differentLocalDay =
                      localDateKeyFmt.format(slotDate) !== currentDay.dateKey;
                    return (
                      <button
                        key={slot}
                        disabled={isBooked}
                        onClick={() => setSelectedSlot(slot)}
                        className={`rounded-xl border px-3 py-3 text-sm transition ${
                          isBooked
                            ? "cursor-not-allowed border-gray-100 bg-gray-50 text-gray-300 line-through"
                            : active
                              ? "border-brand-500 bg-brand-600 font-semibold text-white"
                              : "border-gray-200 bg-white hover:border-brand-400"
                        }`}
                      >
                        <span className="block font-medium">
                          {(differentLocalDay ? localTimeWithDayFmt : localTimeFmt).format(slotDate)}
                        </span>
                        <span
                          className={`block text-[11px] ${active ? "text-brand-100" : "text-gray-400"}`}
                        >
                          {sydneyTimeFmt.format(new Date(slot))} SYD
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-gray-400">Select a day first.</p>
              )}

              <button
                disabled={!selectedSlot}
                onClick={() => setStage("form")}
                className="mt-6 w-full rounded-full bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition enabled:hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none"
              >
                {selectedSlot
                  ? `Continue — ${fullFmt.format(new Date(selectedSlot))}`
                  : "Select a time to continue"}
              </button>
            </div>
          </div>
        )}

        {stage === "form" && selectedSlot && (
          <form onSubmit={submit} className="mx-auto max-w-lg">
            <div className="rounded-xl bg-brand-50 p-4 text-sm text-brand-800 ring-1 ring-brand-100">
              <strong>{fullFmt.format(new Date(selectedSlot))}</strong> ({localTz}) ·{" "}
              {sydneyTimeFmt.format(new Date(selectedSlot))} Sydney time · 30 minutes
              <button
                type="button"
                onClick={() => setStage("pick")}
                className="ml-2 font-semibold underline"
              >
                change
              </button>
            </div>

            <div className="mt-6 grid gap-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink">Full name *</span>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                  placeholder="Jane Citizen"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink">Email *</span>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                  placeholder="you@example.com"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink">
                  Phone <span className="text-gray-400">(optional)</span>
                </span>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                  placeholder="+61 …"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink">
                  What would you like to discuss?
                </span>
                <textarea
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  rows={3}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                  placeholder="e.g. Moving from a working holiday visa to a 482…"
                />
              </label>
              <label className="flex items-start gap-2.5 text-xs leading-relaxed text-gray-500">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-brand-600"
                />
                I agree that ANS stores my details to manage this consultation. My data is kept to
                the minimum needed and deleted on request.
              </label>
            </div>

            {formError && (
              <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{formError}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 w-full rounded-full bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition enabled:hover:bg-brand-700 disabled:opacity-60"
            >
              {submitting ? "Confirming…" : "Confirm booking"}
            </button>
          </form>
        )}

        {stage === "done" && selectedSlot && (
          <div className="mx-auto max-w-lg rounded-2xl border border-brand-200 bg-brand-50 p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-2xl text-white">
              ✓
            </div>
            <h2 className="mt-4 text-2xl font-bold text-ink">Booking confirmed!</h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              <strong>{fullFmt.format(new Date(selectedSlot))}</strong> ({localTz})
              <br />
              {sydneyTimeFmt.format(new Date(selectedSlot))} Sydney time · 30 min · Google Meet
            </p>
            {meetLink && (
              <a
                href={meetLink}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-block rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                Join Google Meet
              </a>
            )}
            <p className="mt-4 text-xs leading-relaxed text-gray-500">
              A confirmation email with your Google Meet link and a calendar invite will be sent
              to <strong>{email}</strong>. Need to change or cancel? Use the link in that email
              or{" "}
              <a href="/contact" className="font-semibold text-brand-700 underline">
                contact us
              </a>
              .
            </p>
          </div>
        )}
      </div>

      {/* ── How it works cards ── */}
      <div className="mx-auto mt-8 grid max-w-4xl gap-4 sm:grid-cols-3">
        {[
          {
            title: "Pick a time",
            desc: "Choose an open slot — times are shown in your timezone.",
            icon: (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
            ),
          },
          {
            title: "Get your link",
            desc: "A Google Meet link arrives by email with a calendar invite.",
            icon: (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M23 7l-7 5 7 5V7z" />
                <rect x="1" y="5" width="15" height="14" rx="2" />
              </svg>
            ),
          },
          {
            title: "Meet an expert",
            desc: "Discuss your visa options and job prospects — free of charge.",
            icon: (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <circle cx="12" cy="12" r="10" />
                <path d="M8 12.5l2.5 2.5L16 9.5" />
              </svg>
            ),
          },
        ].map((c) => (
          <div key={c.title} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-600">
              {c.icon}
            </span>
            <h3 className="mt-3 text-sm font-bold text-ink">{c.title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-500">{c.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
