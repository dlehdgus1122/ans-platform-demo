import Image from "next/image";
import Link from "next/link";

const HERO_MOSAIC = {
  columnOne: [
    { src: "/nurse.png", alt: "Nurse in a hospital corridor" },
    { src: "/welder.png", alt: "Welder in a workshop" },
  ],
  columnTwo: [
    { src: "/itengineer.png", alt: "IT engineer at a workstation" },
    { src: "/engineer.png", alt: "Engineer on a construction site" },
  ],
  pill: [
    { src: "/chef.png", alt: "Chef" },
    { src: "/doctor.png", alt: "Doctor" },
    { src: "/mechanic.png", alt: "Mechanic" },
  ],
};

const pathways = [
  {
    code: "482 → 186",
    name: "Employer Sponsored",
    desc: "Skills in Demand (TSS) visa with a sponsoring employer, leading to permanent residency via the 186 ENS pathway.",
    tag: "Most popular",
  },
  {
    code: "189 / 190",
    name: "Skilled Migration",
    desc: "Points-tested permanent visas for skilled professionals — independent (189) or state nominated (190).",
    tag: "Permanent",
  },
  {
    code: "491",
    name: "Regional Skilled",
    desc: "Regional work and lifestyle with a 5-year visa and a pathway to permanent residency after 3 years.",
    tag: "Regional",
  },
];

const steps = [
  {
    n: "01",
    title: "Free Visa Check",
    desc: "Answer 7 quick questions and see which visa pathways may fit you — in under 3 minutes.",
    href: "/visa-check",
    cta: "Start the check",
    highlight: false,
  },
  {
    n: "02",
    title: "Free Expert Consultation",
    desc: "Pick a time on our calendar, in your own timezone. Meet a specialist over Google Meet, free of charge.",
    href: "/booking",
    cta: "Book a meeting",
    highlight: true,
  },
  {
    n: "03",
    title: "Visa & Job Matching",
    desc: "We guide your visa process and connect you with employers open to sponsorship.",
    href: "/employers",
    cta: "Explore employers",
    highlight: false,
  },
];

export default function Home() {
  return (
    <>
      {/* ── Hero ── */}
      <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-50 via-white to-cyan-50 px-6 py-14 sm:px-12 sm:py-20">
          {/* decorative network dots */}
          <svg
            className="pointer-events-none absolute -right-10 -top-10 h-72 w-72 opacity-20 sm:opacity-40"
            viewBox="0 0 200 200"
            fill="none"
            aria-hidden
          >
            <path d="M30 140 L80 90 L130 130 L180 60" stroke="#12b886" strokeWidth="6" strokeLinecap="round" />
            <circle cx="30" cy="140" r="10" fill="#0ca678" />
            <circle cx="80" cy="90" r="14" fill="#12b886" />
            <circle cx="130" cy="130" r="10" fill="#22b8cf" />
            <circle cx="180" cy="60" r="12" fill="#1864ab" />
          </svg>

          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
                Your journey to Australia
              </p>
              <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">
                Work &amp; Live in Australia,
                <br />
                <span className="bg-gradient-to-r from-brand-600 to-teal-accent bg-clip-text text-transparent">
                  Made Simple.
                </span>
              </h1>
              <p className="mt-5 max-w-md text-base leading-relaxed text-gray-600">
                Join nurses, engineers, tradespeople, and hospitality professionals who found their
                place in Australia — guided every step, and matched with sponsoring employers.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/booking"
                  className="rounded-full bg-brand-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700"
                >
                  Book a Free Consultation
                </Link>
                <Link
                  href="/employers"
                  className="rounded-full border border-gray-300 bg-white px-7 py-3.5 text-sm font-semibold text-ink transition hover:border-brand-500 hover:text-brand-700"
                >
                  Explore Employers
                </Link>
              </div>
            </div>

            {/* right visual — professional photo mosaic */}
            <div className="relative mx-auto grid w-full max-w-sm grid-cols-2 gap-4 pb-6">
              <div className="flex flex-col gap-4 -mt-8">
                {HERO_MOSAIC.columnOne.map((p) => (
                  <div
                    key={p.src}
                    className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-gray-100 shadow-lg shadow-brand-900/5 ring-1 ring-white"
                  >
                    <Image src={p.src} alt={p.alt} fill priority className="object-cover object-top" sizes="200px" />
                  </div>
                ))}
              </div>
              <div className="mt-8 flex flex-col gap-4">
                {HERO_MOSAIC.columnTwo.map((p) => (
                  <div
                    key={p.src}
                    className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-gray-100 shadow-lg shadow-brand-900/5 ring-1 ring-white"
                  >
                    <Image src={p.src} alt={p.alt} fill priority className="object-cover object-top" sizes="200px" />
                  </div>
                ))}
              </div>

              {/* floating pill */}
              <div className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-2xl bg-white px-5 py-3 shadow-xl shadow-brand-900/10 ring-1 ring-gray-100">
                <div className="flex -space-x-2">
                  {HERO_MOSAIC.pill.map((p) => (
                    <div key={p.src} className="relative h-7 w-7 overflow-hidden rounded-full ring-2 ring-white">
                      <Image src={p.src} alt={p.alt} fill className="object-cover object-top" sizes="28px" />
                    </div>
                  ))}
                </div>
                <span className="text-sm font-semibold text-ink">180+ placed this month</span>
                <span className="h-2 w-2 shrink-0 rounded-full bg-brand-500" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust strip ── */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-sm font-semibold tracking-wide text-gray-400">
          <span>482 SKILLS IN DEMAND</span>
          <span>186 ENS</span>
          <span>189 / 190 SKILLED</span>
          <span>491 REGIONAL</span>
          <span>407 TRAINING</span>
          <span>417 / 462 WHV</span>
        </div>
      </section>

      {/* ── Popular pathways ── */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold text-ink">Popular Visa Pathways</h2>
            <p className="mt-2 text-sm text-gray-500">
              The routes our clients most often qualify for.
            </p>
          </div>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {pathways.map((p) => (
            <div
              key={p.code}
              className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                  {p.tag}
                </span>
              </div>
              <h3 className="mt-4 text-2xl font-bold text-ink">{p.code}</h3>
              <p className="text-sm font-semibold text-brand-600">{p.name}</p>
              <p className="mt-3 text-sm leading-relaxed text-gray-500">{p.desc}</p>
              <Link
                href="/visa-check"
                className="mt-5 inline-block text-sm font-semibold text-ink underline-offset-4 group-hover:text-brand-600 group-hover:underline"
              >
                Check my eligibility →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ── Journey made simple ── */}
      <section className="bg-gray-50 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="text-3xl font-bold text-ink">Your Journey Made Simple</h2>
            <p className="mt-3 text-sm leading-relaxed text-gray-500">
              Three clear steps from &ldquo;can I move to Australia?&rdquo; to landing there with a
              visa and a job.
            </p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((s) => (
              <div
                key={s.n}
                className={`flex flex-col rounded-2xl p-7 ${
                  s.highlight
                    ? "bg-gradient-to-b from-brand-600 to-brand-700 text-white shadow-xl shadow-brand-700/25"
                    : "bg-white shadow-sm ring-1 ring-gray-100"
                }`}
              >
                <span
                  className={`text-sm font-bold ${s.highlight ? "text-brand-100" : "text-brand-500"}`}
                >
                  {s.n}
                </span>
                <h3 className={`mt-3 text-xl font-bold ${s.highlight ? "text-white" : "text-ink"}`}>
                  {s.title}
                </h3>
                <p
                  className={`mt-3 flex-1 text-sm leading-relaxed ${
                    s.highlight ? "text-brand-50" : "text-gray-500"
                  }`}
                >
                  {s.desc}
                </p>
                <Link
                  href={s.href}
                  className={`mt-6 inline-block rounded-full px-5 py-2.5 text-center text-sm font-semibold transition ${
                    s.highlight
                      ? "bg-white text-brand-700 hover:bg-brand-50"
                      : "bg-ink text-white hover:bg-brand-600"
                  }`}
                >
                  {s.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA banner ── */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div className="relative mx-auto h-64 w-full max-w-md overflow-hidden rounded-3xl bg-gradient-to-br from-navy via-teal-accent to-brand-400">
            <svg className="absolute inset-0 h-full w-full opacity-25" viewBox="0 0 400 260" fill="none" aria-hidden>
              <path d="M20 220 L100 140 L180 190 L260 90 L340 130 L390 40" stroke="white" strokeWidth="8" strokeLinecap="round" />
              <circle cx="100" cy="140" r="16" fill="white" />
              <circle cx="260" cy="90" r="20" fill="white" />
              <circle cx="340" cy="130" r="14" fill="white" />
            </svg>
            <div className="absolute bottom-4 left-4 rounded-xl bg-white/95 px-4 py-3 shadow">
              <p className="text-sm font-bold text-ink">100% Free</p>
              <p className="text-[11px] text-gray-500">visa check &amp; first consultation</p>
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-extrabold uppercase leading-tight tracking-tight text-ink sm:text-4xl">
              Start your Australian story with ANS
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-gray-500">
              Whether you are a nurse in Manila, a developer in Seoul, or a chef on a working holiday
              in Sydney — there is a pathway for you. Find it today.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <Link
                href="/visa-check"
                className="rounded-full bg-ink px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-600"
              >
                Start Free Visa Check →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
