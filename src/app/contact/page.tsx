"use client";

import { useState } from "react";
import Link from "next/link";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "contact", payload: { name, email, message } }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-ink">Contact Us</h1>
      <p className="mt-2 text-sm leading-relaxed text-gray-500">
        Questions about visas, jobs, or your booking? Send us a message — or{" "}
        <Link href="/booking" className="font-semibold text-brand-700 underline">
          book a free consultation
        </Link>{" "}
        directly.
      </p>

      {state === "done" ? (
        <div className="mt-10 rounded-2xl border border-brand-200 bg-brand-50 p-8 text-center">
          <h2 className="text-xl font-bold text-ink">Message sent!</h2>
          <p className="mt-2 text-sm text-gray-600">
            Thanks {name || "for reaching out"} — we&rsquo;ll get back to you at{" "}
            <strong>{email}</strong> shortly.
          </p>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-8 grid gap-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink">Name *</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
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
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink">Message *</span>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </label>
          {state === "error" && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              Something went wrong — please try again.
            </p>
          )}
          <button
            disabled={state === "sending"}
            className="rounded-full bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700 disabled:opacity-60"
          >
            {state === "sending" ? "Sending…" : "Send message"}
          </button>
        </form>
      )}
    </div>
  );
}
