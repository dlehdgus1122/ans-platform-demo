// Booking confirmation + staff notification emails via the Resend REST API.
// Everything no-ops gracefully when RESEND_API_KEY is not set.

const RESEND_ENDPOINT = "https://api.resend.com/emails";

interface Attachment {
  filename: string;
  content: string; // base64
}

async function sendEmail(opts: {
  to: string;
  subject: string;
  html: string;
  attachments?: Attachment[];
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;
  const from = process.env.EMAIL_FROM || "ANS <onboarding@resend.dev>";

  const res = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [opts.to],
      subject: opts.subject,
      html: opts.html,
      attachments: opts.attachments,
    }),
  });
  if (!res.ok) {
    console.error("Resend error:", res.status, await res.text());
    return false;
  }
  return true;
}

/** RFC 5545 .ics calendar invite (times in UTC). */
function buildIcs(opts: {
  startUtc: Date;
  durationMin: number;
  summary: string;
  description: string;
  meetLink?: string | null;
}): string {
  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = new Date(opts.startUtc.getTime() + opts.durationMin * 60_000);
  const uid = `${opts.startUtc.getTime()}@ans-booking`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ANS//Booking//EN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${fmt(new Date(opts.startUtc))}`,
    `DTSTART:${fmt(opts.startUtc)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${opts.summary}`,
    `DESCRIPTION:${opts.description.replace(/\n/g, "\\n")}`,
    ...(opts.meetLink ? [`LOCATION:${opts.meetLink}`, `URL:${opts.meetLink}`] : []),
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n");
}

export async function sendBookingConfirmation(opts: {
  to: string;
  name: string;
  startUtc: Date;
  meetLink?: string | null;
}): Promise<boolean> {
  const sydney = new Intl.DateTimeFormat("en-AU", {
    timeZone: "Australia/Sydney",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(opts.startUtc);

  const ics = buildIcs({
    startUtc: opts.startUtc,
    durationMin: 30,
    summary: "ANS Free Visa Consultation",
    description: `Free 30-minute video consultation with ANS (Australia Network Services).${
      opts.meetLink ? `\nJoin: ${opts.meetLink}` : ""
    }`,
    meetLink: opts.meetLink,
  });

  const meetBlock = opts.meetLink
    ? `<p style="margin:24px 0"><a href="${opts.meetLink}" style="background:#0ca678;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:600">Join Google Meet</a></p>
       <p style="color:#667">Meet link: <a href="${opts.meetLink}">${opts.meetLink}</a></p>`
    : `<p style="color:#667">Your Google Meet link will be sent in a follow-up email before the meeting.</p>`;

  return sendEmail({
    to: opts.to,
    subject: `Booking confirmed — ANS consultation, ${sydney} (Sydney)`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#14202b">
        <h2 style="color:#0ca678">Your consultation is confirmed</h2>
        <p>Hi ${opts.name},</p>
        <p>Your free 30-minute video consultation with <strong>ANS — Australia Network Services</strong> is booked for:</p>
        <p style="font-size:17px"><strong>${sydney}</strong> (Sydney time)</p>
        <p style="color:#667">The attached calendar invite shows the time in your own timezone.</p>
        ${meetBlock}
        <p style="color:#667;font-size:13px">Need to change or cancel? Just reply to this email.</p>
      </div>`,
    attachments: [
      {
        filename: "ans-consultation.ics",
        content: Buffer.from(ics).toString("base64"),
      },
    ],
  });
}

/** Heads-up to ANS staff about a new booking or lead. */
export async function notifyStaff(subject: string, html: string): Promise<boolean> {
  const to = process.env.ANS_NOTIFY_EMAIL;
  if (!to) return false;
  return sendEmail({ to, subject, html });
}
