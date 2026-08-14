"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { INDUSTRIES, AU_STATES, INDUSTRY_IMAGES, type Employer } from "@/lib/employers";

export default function EmployersPage() {
  const [employers, setEmployers] = useState<Employer[] | null>(null);
  const [search, setSearch] = useState("");
  const [industry, setIndustry] = useState("all");
  const [state, setState] = useState("all");
  const [sponsorOnly, setSponsorOnly] = useState(false);

  // launch-notify form (shown while the directory is empty)
  const [email, setEmail] = useState("");
  const [notifyState, setNotifyState] = useState<"idle" | "sending" | "done" | "error">("idle");

  useEffect(() => {
    fetch("/api/employers")
      .then((r) => r.json())
      .then((d) => setEmployers(d.employers ?? []))
      .catch(() => setEmployers([]));
  }, []);

  const filtered = useMemo(() => {
    if (!employers) return [];
    const q = search.trim().toLowerCase();
    return employers.filter((e) => {
      if (industry !== "all" && e.industry !== industry) return false;
      if (state !== "all" && e.state !== state) return false;
      if (sponsorOnly && !e.sponsor) return false;
      if (!q) return true;
      return [e.name, e.city, e.roles, e.description].some((v) =>
        v?.toLowerCase().includes(q)
      );
    });
  }, [employers, search, industry, state, sponsorOnly]);

  async function submitNotify(e: React.FormEvent) {
    e.preventDefault();
    setNotifyState("sending");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "employers-notify", payload: { email } }),
      });
      setNotifyState(res.ok ? "done" : "error");
    } catch {
      setNotifyState("error");
    }
  }

  if (employers === null) {
    return <div className="py-24 text-center text-sm text-gray-400">Loading…</div>;
  }

  /* ── empty state: coming soon + notify ── */
  if (employers.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <span className="rounded-full bg-brand-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-brand-700">
          Coming soon
        </span>
        <h1 className="mt-5 text-3xl font-bold text-ink sm:text-4xl">Employer Directory</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-gray-500">
          We are building a searchable directory of Australian employers open to visa
          sponsorship — company profiles, industries, locations and open roles. Leave your email
          and we will let you know the moment it launches.
        </p>
        {notifyState === "done" ? (
          <p className="mx-auto mt-8 max-w-sm rounded-xl bg-brand-50 p-4 text-sm font-medium text-brand-800">
            You&rsquo;re on the list! We&rsquo;ll email you when the directory goes live.
          </p>
        ) : (
          <form onSubmit={submitNotify} className="mx-auto mt-8 flex max-w-md gap-2">
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="flex-1 rounded-full border border-gray-200 px-5 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
            <button
              disabled={notifyState === "sending"}
              className="rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
              {notifyState === "sending" ? "…" : "Notify me"}
            </button>
          </form>
        )}
        {notifyState === "error" && (
          <p className="mt-3 text-sm text-red-600">Something went wrong — please try again.</p>
        )}
      </div>
    );
  }

  /* ── directory ── */
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-ink">Employer Directory</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-500">
        Australian employers we work with. Companies marked{" "}
        <span className="font-semibold text-brand-700">Sponsor</span> can sponsor work visas
        (482/186). Interested in one? Book a free consultation and mention it.
      </p>

      {/* filters */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search company, role, city…"
          className="w-60 rounded-full border border-gray-200 px-4 py-2 text-sm outline-none transition focus:border-brand-500"
        />
        <select
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          className="rounded-full border border-gray-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
        >
          <option value="all">All industries</option>
          {INDUSTRIES.map((i) => (
            <option key={i} value={i}>{i}</option>
          ))}
        </select>
        <select
          value={state}
          onChange={(e) => setState(e.target.value)}
          className="rounded-full border border-gray-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
        >
          <option value="all">All states</option>
          {AU_STATES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
          <input
            type="checkbox"
            checked={sponsorOnly}
            onChange={(e) => setSponsorOnly(e.target.checked)}
            className="h-4 w-4 accent-brand-600"
          />
          Sponsor only
        </label>
        <span className="ml-auto text-xs text-gray-400">
          {filtered.length} of {employers.length} companies
        </span>
      </div>

      {/* cards */}
      <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.length === 0 && (
          <p className="col-span-full py-14 text-center text-sm text-gray-400">
            No companies match those filters.
          </p>
        )}
        {filtered.map((e) => (
          <div
            key={e.id}
            className="relative flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            {/* industry background photo with readability overlay */}
            {INDUSTRY_IMAGES[e.industry] && (
              <div
                aria-hidden
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${INDUSTRY_IMAGES[e.industry]})` }}
              />
            )}
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-white via-white/90 to-white/60"
            />
            <div className="relative flex items-start justify-between gap-2">
              <h2 className="text-lg font-bold text-ink">{e.name}</h2>
              {e.sponsor && (
                <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-700 ring-1 ring-brand-200">
                  Sponsor
                </span>
              )}
            </div>
            <p className="relative mt-1 text-xs font-medium text-gray-500">
              {e.industry} · {e.city ? `${e.city}, ` : ""}{e.state}
            </p>
            {e.roles && (
              <div className="relative mt-3 flex flex-wrap gap-1.5">
                {e.roles.split(",").map((r) => (
                  <span key={r} className="rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-medium text-gray-600 ring-1 ring-gray-200">
                    {r.trim()}
                  </span>
                ))}
              </div>
            )}
            {e.description && (
              <p className="relative mt-3 flex-1 text-sm leading-relaxed text-gray-600">{e.description}</p>
            )}
            <div className="relative mt-4 flex items-center gap-3">
              <Link
                href={`/booking?employer=${encodeURIComponent(e.name)}`}
                className="rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-600"
              >
                Enquire via free consultation →
              </Link>
              {e.website && (
                <a
                  href={e.website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-medium text-gray-400 underline hover:text-brand-600"
                >
                  Website
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
