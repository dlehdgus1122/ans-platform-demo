# ANS Platform — Portfolio Demo

A sanitized, standalone republish of the customer-facing side of a real web platform I built and operate for **ANS (Australia Network Services)** — a service connecting skilled professionals with employment opportunities in Australia.

> **This is a demo build, not the live business site.** The admin CRM, staff authentication, and customer document portal — the parts that touch real client data — have been removed entirely. What's left is the public marketing site and the interactive tools, running against an in-memory data store with no connection to production.

## What this shows

- **Visa eligibility wizard** (`/visa-check`) — a 7-step, client-side rule engine (`src/lib/visa-rules.json`) that scores a visitor's answers against Australian visa pathways and returns fit-level result cards.
- **Self-scheduling consultation booking** (`/booking`) — generates available Sydney business-hour slots, renders them in the visitor's own timezone, and books through an API route with slot uniqueness enforced at the database level.
- **Employer directory** (`/employers`) — filterable by industry and state, backed by a public read-only API route.
- **Lead capture** (`/contact`, employer notify) — a single API surface (`/api/leads`) for every inbound form on the site.
- **Optional integrations, all fail-soft** — Supabase (Postgres) for persistence, Resend for booking-confirmation emails with a generated `.ics` calendar invite, and Google Calendar for auto-generated Meet links. None are required: with no environment variables set, everything runs on an in-memory dev store so the app is fully functional out of the box.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4 · Supabase (optional) · Resend (optional)

## Run it

```bash
npm install
npm run dev
```

No `.env.local` needed — see `.env.example` for the optional integrations.

## What was removed for this demo

- `/admin` — staff login + CRM dashboard for managing leads, bookings, and employers
- `/portal` — OTP-authenticated customer portal for document upload and case chat
- Everything those two features touched: admin auth, portal auth, document storage, and their API routes

The full platform is closed-source and in production; this repository exists to show the engineering, not to operate a business.
